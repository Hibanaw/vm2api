import type { Vm } from '@/types/panel-vm'
import { describe, expect, it } from 'vitest'
import { vmListState, vmWindows } from './vm-rack-model'
import { windowTiming } from './window-timing'

function vm(over: Partial<Vm> = {}): Vm {
  return {
    id: 'vm-01',
    has_token: true,
    has_refresh: true,
    schedulable: true,
    schedule_state: 'on',
    availability: { key: 'ok', usable: true, text: '可用' },
    utilization_5h: 0.2,
    utilization_7d: 0.4,
    ...over,
  }
}

describe('quota pace markers', () => {
  const now = Date.parse('2026-11-25T12:00:00Z')
  const hour = 3600_000
  const quota = {
    limit_5h: 0.8,
    limit_7d: 0.6,
    block_on_5h: true,
    block_on_7d: true,
    weekly_split: false,
  }

  it('scales the halfway marker by each effective slot cap', () => {
    const [short, long] = vmWindows(
      vm({
        quota_policy: quota,
        reset_5h: new Date(now + 2.5 * hour).toISOString(),
        reset_7d: new Date(now + 84 * hour).toISOString(),
      })
    )
    expect(windowTiming(short, now)).toMatchObject({
      elapsedPct: 50,
      targetPct: 40,
      pace: 0.5,
    })
    expect(windowTiming(long, now).targetPct).toBe(30)
  })

  it('keeps the marker at zero until a new reset is reported', () => {
    const [short, long] = vmWindows(
      vm({
        reset_5h: new Date(now - hour).toISOString(),
        utilization_7d: null,
      })
    )
    for (const window of [short, long]) {
      expect(windowTiming(window, now)).toMatchObject({
        elapsedPct: 0,
        targetPct: 0,
        startMs: null,
        pace: null,
      })
    }
    expect(long.pct).toBeNull()
  })
})

describe('Codex custom 24h window (#1744)', () => {
  it('renders 24H window as live with 24h timing instead of 5H/7D', () => {
    const now = Date.parse('2026-11-24T12:00:00Z')
    const resetAt = new Date(now + 12 * 3600_000).toISOString()
    const slot = vm({
      platform: 'openai',
      family: 'codex',
      utilization_5h: null,
      utilization_7d: null,
      codex_usage: {
        windows: [
          {
            id: '24h',
            label: '24h',
            used_percent: 1,
            window_minutes: 1440,
            reset_at: resetAt,
          },
        ],
      },
    })
    const rows = vmWindows(slot)
    expect(rows).toEqual([
      {
        key: '24h',
        label: '24H',
        pct: 1,
        note: null,
        reset: resetAt,
        windowMinutes: 1440,
      },
    ])
    expect(vmListState(slot)).toBe('normal')
    const timing = windowTiming(rows[0], now)
    expect(timing.elapsedPct).toBeCloseTo(50, 5)
  })
})
