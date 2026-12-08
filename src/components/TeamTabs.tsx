import { useState } from 'react'
import type { TeamTab } from '../content/types'
import { TeamGrid } from './TeamGrid'

interface TeamTabsProps {
  tabs: TeamTab[]
}

/**
 * A simple toggle above the team grid — pick a tab, see that group's
 * people. Defaults to the first tab. With a single tab, there's
 * nothing to switch between, so its label renders as a plain
 * (non-interactive) heading instead of a clickable toggle.
 */
export function TeamTabs({ tabs }: TeamTabsProps) {
  const [active, setActive] = useState(0)

  return (
    <div>
      {tabs.length > 1 ? (
        <div className="team-tabs" role="tablist" aria-label="Team">
          {tabs.map((tab, i) => (
            <button
              key={tab.label}
              type="button"
              role="tab"
              aria-selected={i === active}
              className={`team-tab${i === active ? ' is-active' : ''}`}
              onClick={() => setActive(i)}
            >
              {tab.label}
            </button>
          ))}
        </div>
      ) : (
        <div className="team-tabs">
          <span className="team-tab is-active">{tabs[0].label}</span>
        </div>
      )}
      <TeamGrid members={tabs[active].members} />
    </div>
  )
}
