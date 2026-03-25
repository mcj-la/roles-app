import { useState } from 'react'
import { ChevronDown, ChevronRight, ExternalLink, AlertTriangle, CheckCircle } from 'lucide-react'
import styles from './RoleDetail.module.css'

const FMT = n => n >= 1000 ? (n/1000).toFixed(1)+'K' : Math.round(n).toString()

function StatCard({ label, value, sub, color }) {
  return (
    <div className={styles.statCard}>
      <div className={styles.statVal} style={{ color: color || 'var(--t)' }}>{value}</div>
      <div className={styles.statLabel}>{label}</div>
      {sub && <div className={styles.statSub}>{sub}</div>}
    </div>
  )
}

function CoverageBar({ pct, color }) {
  return (
    <div className={styles.covBarWrap}>
      <div className={styles.covBar}>
        <div className={styles.covFill} style={{ width: `${pct}%`, background: color }} />
      </div>
      <span className={styles.covPct} style={{ color }}>{pct}%</span>
    </div>
  )
}

function DomainRow({ domain, color, maxEngagement }) {
  const [open, setOpen] = useState(false)
  const hasContent = domain.content_count > 0
  const engPct = maxEngagement > 0 ? (domain.engagement_91d / maxEngagement) * 100 : 0
  return (
    <div className={styles.domainRow}>
      <button className={styles.domainHeader} onClick={() => setOpen(o => !o)}>
        <div className={styles.domainLeft}>
          <span className={styles.domainIcon}>{open ? <ChevronDown size={12}/> : <ChevronRight size={12}/>}</span>
          <span className={styles.domainName}>{domain.domain}</span>
          <span className={styles.domainLevel} style={{ background: color+'20', color }}>L{domain.level}</span>
          <span className={styles.domainSection}>{domain.section}</span>
        </div>
        <div className={styles.domainRight}>
          <div className={styles.engBar}>
            <div className={styles.engFill} style={{ width:`${engPct}%`, background: color }} />
          </div>
          <span className={styles.domainEngage}>{FMT(domain.engagement_91d)}h</span>
          <span className={styles.domainCount}>{domain.content_count} items</span>
          <span className={styles.domainSplit}>{domain.video_count}v · {domain.lab_count}L</span>
        </div>
      </button>
      {open && (
        <div className={styles.domainBody}>
          <div className={styles.domainPaths}>
            <span className={styles.pathsLabel}>REQUIRED PATHS</span>
            {domain.required_paths.map((p, i) => (
              <span key={i} className={styles.pathChip}>{p}</span>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}

function ContentRow({ item, color }) {
  return (
    <div className={styles.contentRow}>
      <div className={styles.contentLeft}>
        <span className={`${styles.typeTag} ${item.type === 'Video' ? styles.typeVideo : styles.typeLab}`}>
          {item.type === 'Video' ? 'VID' : 'LAB'}
        </span>
        <div className={styles.contentInfo}>
          <span className={styles.contentTitle}>
            {item.title}
            {item.url && item.url !== 'nan' && (
              <a href={item.url} target="_blank" rel="noreferrer" className={styles.extLink}>
                <ExternalLink size={10} />
              </a>
            )}
          </span>
          <span className={styles.contentMeta}>
            {item.path && <span className={styles.pathTag}>{item.path}</span>}
            {item.topic && <span className={styles.topicTag}>{item.topic}</span>}
            {item.level && <span className={styles.levelTag}>{item.level}</span>}
            {item.is_top_path && <span className={styles.topPathTag}>TOP PATH</span>}
          </span>
        </div>
      </div>
      <div className={styles.contentRight}>
        <span className={styles.engVal} style={{ color }}>{FMT(item.engagement_91d)}h</span>
        <span className={styles.engAll}>{FMT(item.engagement_all)} users</span>
      </div>
    </div>
  )
}

export default function RoleDetail({ role }) {
  const [activeTab, setActiveTab] = useState('overview')
  const [contentFilter, setContentFilter] = useState('all')

  const maxDomainEngagement = Math.max(...(role.skill_domains || []).map(d => d.engagement_91d), 1)

  const filteredContent = (role.top_content || []).filter(item => {
    if (contentFilter === 'all') return true
    if (contentFilter === 'video') return item.type === 'Video'
    if (contentFilter === 'lab') return item.type === 'Lab'
    if (contentFilter === 'top') return item.is_top_path
    return true
  })

  return (
    <div className={styles.wrap}>
      {/* ── Stats bar ── */}
      <div className={styles.statsBar} style={{ borderBottomColor: role.color + '40' }}>
        <StatCard label="CONTENT ITEMS" value={role.content_count.toLocaleString()} sub={`${role.video_count}v · ${role.lab_count}L`} color={role.color} />
        <div className={styles.statDivider} />
        <StatCard label="91-DAY ENGAGEMENT" value={FMT(role.engagement_91d)+'h'} sub="hrs watched + lab time" color={role.color} />
        <div className={styles.statDivider} />
        <StatCard label="ALL-TIME USERS" value={FMT(role.engagement_all)} color="var(--t)" />
        <div className={styles.statDivider} />
        <div className={styles.coverageBlock}>
          <div className={styles.statLabel}>PATH COVERAGE</div>
          <CoverageBar pct={role.path_coverage_pct} color={role.color} />
          <div className={styles.statSub}>{role.paths_present} of {role.required_path_count} paths covered</div>
        </div>
      </div>

      {/* ── Tabs ── */}
      <div className={styles.tabs}>
        {['overview','domains','content','gaps'].map(t => (
          <button key={t} className={`${styles.tab} ${activeTab===t ? styles.tabOn : ''}`}
            style={activeTab===t ? { color: role.color, borderBottomColor: role.color } : {}}
            onClick={() => setActiveTab(t)}>
            {t.toUpperCase()}
          </button>
        ))}
      </div>

      {/* ── Tab content ── */}
      <div className={styles.body}>

        {/* OVERVIEW */}
        {activeTab === 'overview' && (
          <div className={styles.overviewGrid}>
            <div className={styles.overviewCard}>
              <div className={styles.cardTitle}>ROLE DESCRIPTION</div>
              <p className={styles.roleDesc}>{role.description}</p>
              <div className={styles.cardTitle} style={{marginTop:16}}>CORE SKILLS</div>
              <ul className={styles.skillList}>
                {role.skills?.map((s,i) => <li key={i}>{s}</li>)}
              </ul>
            </div>
            <div className={styles.overviewCard}>
              <div className={styles.cardTitle}>TOOLS & TECHNOLOGIES</div>
              <div className={styles.toolChips}>
                {role.tools?.map((t,i) => (
                  <span key={i} className={styles.toolChip} style={{ borderColor: role.color+'40', color: role.color }}>{t}</span>
                ))}
              </div>
              <div className={styles.cardTitle} style={{marginTop:16}}>CERTIFICATION CAPSTONES</div>
              {role.certs?.map((c,i) => (
                <div key={i} className={styles.certRow}>
                  <CheckCircle size={11} style={{ color: role.color, flexShrink:0 }} />
                  <span>{c.cert_name}</span>
                  {c.path && <span className={styles.certPath}>→ {c.path}</span>}
                </div>
              ))}
            </div>
          </div>
        )}

        {/* DOMAINS */}
        {activeTab === 'domains' && (
          <div className={styles.domainsWrap}>
            <div className={styles.domainLegend}>
              <span>▸ Click a domain row to expand required paths</span>
              <span>Sorted by skill level within primary / secondary grouping</span>
            </div>
            {['primary','secondary'].map(section => {
              const sectionDomains = (role.skill_domains||[]).filter(d => d.section === section)
              if (!sectionDomains.length) return null
              return (
                <div key={section}>
                  <div className={styles.sectionLabel}>{section.toUpperCase()} DOMAIN SKILLS</div>
                  {sectionDomains.sort((a,b)=>a.level-b.level).map((d,i) => (
                    <DomainRow key={i} domain={d} color={role.color} maxEngagement={maxDomainEngagement} />
                  ))}
                </div>
              )
            })}
          </div>
        )}

        {/* CONTENT */}
        {activeTab === 'content' && (
          <div className={styles.contentWrap}>
            <div className={styles.contentControls}>
              <span className={styles.contentCount}>Showing top 200 by 91-day engagement</span>
              <div className={styles.filterGroup}>
                {[['all','ALL'],['video','VIDEOS'],['lab','LABS'],['top','TOP PATH']].map(([v,l]) => (
                  <button key={v} className={`${styles.filterBtn} ${contentFilter===v ? styles.filterOn : ''}`}
                    style={contentFilter===v ? { background: role.color+'20', color: role.color, borderColor: role.color+'50' } : {}}
                    onClick={() => setContentFilter(v)}>
                    {l}
                  </button>
                ))}
              </div>
            </div>
            <div className={styles.contentList}>
              {filteredContent.map((item,i) => (
                <ContentRow key={i} item={item} color={role.color} />
              ))}
            </div>
          </div>
        )}

        {/* GAPS */}
        {activeTab === 'gaps' && (
          <div className={styles.gapsWrap}>
            <div className={styles.gapHeader}>
              <AlertTriangle size={14} style={{ color:'var(--gap)' }} />
              <span>{role.missing_paths.length} path gap{role.missing_paths.length !== 1 ? 's' : ''} identified for {role.title}</span>
            </div>
            {role.missing_paths.length === 0 ? (
              <div className={styles.noGaps}>
                <CheckCircle size={20} style={{ color: role.color }} />
                <span>All required paths are covered in the library.</span>
              </div>
            ) : (
              <div className={styles.gapList}>
                {role.missing_paths.map((p,i) => (
                  <div key={i} className={styles.gapItem}>
                    <div className={styles.gapDot} />
                    <div>
                      <div className={styles.gapPath}>{p}</div>
                      <div className={styles.gapNote}>No content currently mapped to this required path</div>
                    </div>
                  </div>
                ))}
              </div>
            )}
            <div className={styles.coveredSection}>
              <div className={styles.coveredLabel}>COVERED PATHS ({role.paths_present})</div>
              <div className={styles.coveredList}>
                {(role.required_paths || []).filter(p => !role.missing_paths.includes(p)).map((p,i) => (
                  <div key={i} className={styles.coveredItem}>
                    <CheckCircle size={10} style={{ color: role.color, flexShrink:0 }} />
                    <span>{p}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
