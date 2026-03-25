import { useState } from 'react'
import rolesData from './data/rolesData.json'
import Header from './components/Header.jsx'
import RoleGrid from './components/RoleGrid.jsx'
import RoleDetail from './components/RoleDetail.jsx'

const ROLE_COLORS = {
  'CLD-ARCH':     'var(--arch)',
  'CLD-INFRA':    'var(--infra)',
  'CLD-SEC':      'var(--sec)',
  'CLD-NET':      'var(--net)',
  'CLD-DELIVERY': 'var(--delivery)',
  'CLD-DATA':     'var(--data)',
}

const ROLE_ORDER = ['CLD-ARCH','CLD-INFRA','CLD-SEC','CLD-NET','CLD-DELIVERY','CLD-DATA']

export default function App() {
  const [activeRole, setActiveRole] = useState(null)

  const roles = ROLE_ORDER.map(id => ({
    ...rolesData[id],
    color: ROLE_COLORS[id],
  }))

  const selected = activeRole ? { ...rolesData[activeRole], color: ROLE_COLORS[activeRole] } : null

  return (
    <div style={{ display:'flex', flexDirection:'column', minHeight:'100vh' }}>
      <Header
        activeRole={selected}
        onBack={() => setActiveRole(null)}
        roles={roles}
      />
      {selected
        ? <RoleDetail role={selected} onBack={() => setActiveRole(null)} allRoles={roles} />
        : <RoleGrid roles={roles} onSelect={rid => setActiveRole(rid)} />
      }
    </div>
  )
}
