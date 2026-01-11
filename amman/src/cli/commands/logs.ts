import { maybeAmmanInstance } from '../utils'
import { pipeTrezoaLogs } from '../utils/trezoa-logs'

export function handleLogsCommand() {
  return pipeTrezoaLogs(maybeAmmanInstance())
}
