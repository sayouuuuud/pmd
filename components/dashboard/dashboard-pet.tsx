'use client'

import { useEffect, useState } from 'react'
import styles from './dashboard-pet.module.css'

export function DashboardPet() {
  const [waving, setWaving] = useState(false)

  useEffect(() => {
    if (!waving) return
    const timeout = window.setTimeout(() => setWaving(false), 1100)
    return () => window.clearTimeout(timeout)
  }, [waving])

  return (
    <div className={styles.stage}>
      <button type="button" className={styles.button} aria-label="حيّي الروبوت" title="حيّي الروبوت" data-waving={waving} onClick={() => setWaving(true)}>
        <span aria-hidden="true" className={styles.shadow} />
        <span aria-hidden="true" className={styles.robot}>
          <span className={styles.antenna} />
          <span className={styles.arm} />
          <span className={styles.body} />
          <span className={styles.head}>
            <span className={styles.face}>
              <span className={styles.eye} />
              <span className={styles.mouth} />
              <span className={styles.eye} />
            </span>
          </span>
        </span>
      </button>
      <span className="sr-only" role="status">{waving ? 'الروبوت بيسلّم عليك' : ''}</span>
    </div>
  )
}
