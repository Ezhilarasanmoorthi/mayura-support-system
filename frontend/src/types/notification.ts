export interface AppNotification {
  id: string
  title: string
  message: string
  read: boolean
  createdAt: string
  // Optional in-app path to open when the notification is selected.
  link?: string
}