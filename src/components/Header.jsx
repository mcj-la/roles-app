import { ChevronLeft } from 'lucide-react'
import styles from './Header.module.css'

export default function Header({ activeRole, onBack }) {
  return (
    <header className={styles.header}>
      <div className={styles.left}>
        {activeRole && (
          <button className={styles.back} onClick={onBack}>
            <ChevronLeft size={14} />
            <span>ALL ROLES</span>
          </button>
        )}
        <div className={styles.logo}>
          <span className={styles.mark} style={activeRole ? { color: activeRole.color } : {}}>◈</span>
          <div>
            <div className={styles.title}>
              {activeRole ? activeRole.title.toUpperCase() : 'CLOUD ROLES COVERAGE'}
            </div>
            <div className={styles.sub}>
              {activeRole ? activeRole.id : 'Q2 2026 · CONTENT LIBRARY ANALYSIS'}
            </div>
          </div>
        </div>
      </div>
      {activeRole && (
        <div className={styles.meta}>
          <span className={styles.metaChip} style={{ background: activeRole.color + '18', color: activeRole.color }}>
            {activeRole.nice}
          </span>
          <span className={styles.metaAdj}>
            Adjacent: {activeRole.adjacent?.join(' · ') || '—'}
          </span>
        </div>
      )}
    </header>
  )
}
