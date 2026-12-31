export const title = 'Comments'
export const note = 'Reply in a thread, mention a teammate and toggle the Helpful reaction.'
import { Conversation } from './Conversation'
export default function Comments() {
  return <Conversation comments />
}
