import styles from './RoleGrid.module.css'
import { ArrowRight } from 'lucide-react'

const FMT = n => n >= 1000 ? (n/1000).toFixed(0)+'K' : String(n)
const FMT_ENGAGE = n => n >= 1000 ? (n/1000).toFixed(1)+'K' : Math.round(n).toString()

function RadialProgress({ pct, color, size = 64 }) {
  const r = (size - 10) / 2
  const circ = 2 * Math.PI * r
  const dash = (pct / 100) * circ
  return (
    <svg width={size} height={size} style={{ transform: 'rotate(-90deg)', flexShrink: 0 }}>
      <circle cx={size/2} cy={size/2} r={r} fill="none" stroke="var(--border2)" strokeWidth={5} />
      <circle cx={size/2} cy={size/2} r={r} fill="none" stroke={color} strokeWidth={5}
        strokeDasharray={`${dash} ${circ}`} strokeLinecap="round"
        style={{ transition: 'stroke-dasharray .6s ease' }} />
      <text x={size/2} y={size/2} textAnchor="middle" dominantBaseline="central"
        fill={color} fontSize={11} fontFamily="var(--disp)" fontWeight="700"
        style={{ transform: 'rotate(90deg)', transformOrigin: `${size/2}px ${size/2}px` }}>
        {pct}%
      </text>
    </svg>
  )
}

function MiniBar({ value, max, color }) {
  const pct = max > 0 ? Math.min((value / max) * 100, 100) : 0
  return (
    <div style={{ display:'flex', alignItems:'center', gap:8 }}>
      <div style={{ flex:1, height:4, background:'var(--border)', borderRadius:2, overflow:'hidden' }}>
        <div style={{ width:`${pct}%`, height:'100%', background:color, borderRadius:2 }} />
      </div>
    </div>
  )
}

export default function RoleGrid({ roles, onSelect }) {
  const maxEngagement = Math.max(...roles.map(r => r.engagement_91d))
  const maxContent    = Math.max(...roles.map(r => r.content_count))

  return (
    <div className={styles.wrap}>
      <div className={styles.topBar}>
        <div className={styles.topLabel}>6 ROLES IN SCOPE</div>
        <div className={styles.topStats}>
          <span>Total mapped items: <strong>{roles.reduce((s,r)=>s+r.content_count,0).toLocaleString()}</strong></span>
          <span>Total 91d engagement: <strong>{FMT_ENGAGE(roles.reduce((s,r)=>s+r.engagement_91d,0))}h</strong></span>
        </div>
      </div>

      <div className={styles.grid}>
        {roles.map(role => (
          <button key={role.id} className={styles.card} onClick={() => onSelect(role.id)}
            style={{ '--c': role.color }}>

            <div className={styles.cardHeader}>
              <div className={styles.roleId}>{role.id}</div>
              <ArrowRight size={14} className={styles.arrow} />
            </div>

            <div className={styles.roleTitle}>{role.title}</div>
            <div className={styles.roleDesc}>{role.description}</div>

            <div className={styles.metricsRow}>
              <RadialProgress pct={role.path_coverage_pct} color={role.color} size={68} />
              <div className={styles.metricsList}>
                <div className={styles.metric}>
                  <span className={styles.mVal}>{role.content_count.toLocaleString()}</span>
                  <span className={styles.mLbl}>CONTENT ITEMS</span>
                </div>
                <div className={styles.metricSplit}>
                  <div className={styles.metric}>
                    <span className={styles.mVal} style={{ fontSize:15 }}>{FMT(role.video_count)}</span>
                    <span className={styles.mLbl}>VIDEOS</span>
                  </div>
                  <div className={styles.metric}>
                    <span className={styles.mVal} style={{ fontSize:15 }}>{FMT(role.lab_count)}</span>
                    <span className={styles.mLbl}>LABS</span>
                  </div>
                </div>
              </div>
            </div>

            <div className={styles.engageSection}>
              <div className={styles.engageRow}>
                <span className={styles.engageLbl}>91-DAY ENGAGEMENT</span>
                <span className={styles.engageVal} style={{ color: role.color }}>
                  {FMT_ENGAGE(role.engagement_91d)}h
                </span>
              </div>
              <MiniBar value={role.engagement_91d} max={maxEngagement} color={role.color} />
            </div>

            <div className={styles.pathRow}>
              <span className={styles.pathLbl}>PATH COVERAGE</span>
              <span className={styles.pathVal}>
                {role.paths_present}<span style={{color:'var(--tm)'}}> / {role.required_path_count}</span>
              </span>
            </div>

            {role.missing_paths.length > 0 && (
              <div className={styles.gapBadge}>
                {role.missing_paths.length} PATH GAP{role.missing_paths.length > 1 ? 'S' : ''}
              </div>
            )}
          </button>
        ))}
      </div>
    </div>
  )
}
