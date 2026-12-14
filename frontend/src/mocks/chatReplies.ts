import type { ChatReply } from '@/types/chat'

// MOCK DATA: sample replies written in the app to test the chat interface.
// They are generic troubleshooting text, not answers from a real assistant.
interface MockRule {
  pattern: RegExp
  text: string
  suggestTicket: boolean
}

const MOCK_RULES: MockRule[] = [
  {
    pattern: /\b(human|person|agent|employee|ticket|escalate|someone)\b/i,
    text: 'No problem. This is best handled by our support team. Please create a ticket and an employee will pick it up and reply to you.',
    suggestTicket: true,
  },
  {
    pattern: /didn'?t help|still|not working|no luck|same problem|did not work/i,
    text: 'Sorry that did not fix it. This needs a closer look from our support team. Please create a ticket so an employee can help you directly.',
    suggestTicket: true,
  },
  {
    pattern: /wi-?fi|network|internet|vpn|connect/i,
    text: 'Let us try a few quick fixes for the connection problem:\n1. Turn Wi-Fi off and on again.\n2. Restart your router or modem and wait two minutes.\n3. Forget the network and reconnect to it.\n4. Try another device on the same network to see whether the network or your device is the cause.\n\nDid that help?',
    suggestTicket: false,
  },
  {
    pattern: /password|log ?in|locked|account|2fa|two-factor/i,
    text: 'For sign-in problems, try this:\n1. Use the "Forgot password?" link on the sign-in page.\n2. Check that Caps Lock is off and the email address is spelled correctly.\n3. If your account is locked, wait a few minutes before trying again.\n\nDid that help?',
    suggestTicket: false,
  },
  {
    pattern: /print/i,
    text: 'Let us check the printer:\n1. Make sure it is switched on and has paper.\n2. Check that it shows as online in your device settings.\n3. Restart the printer and your computer.\n4. Clear any stuck jobs from the print queue.\n\nDid that help?',
    suggestTicket: false,
  },
  {
    pattern: /slow|freez|crash|lag|install|update/i,
    text: 'For slow or crashing software, try this:\n1. Close apps you are not using and restart the computer.\n2. Check that your system and the app are up to date.\n3. Free up disk space if the drive is almost full.\n4. Reinstall the app if only that app is affected.\n\nDid that help?',
    suggestTicket: false,
  },
  {
    pattern: /laptop|keyboard|screen|mouse|boot|battery|hardware|monitor/i,
    text: 'Hardware problems often need hands-on help. Try these first:\n1. Restart the device and check all cables and power.\n2. Unplug accessories and test one at a time.\n3. Try the device in a different socket or on a different screen.\n\nIf it still happens, please create a ticket so an employee can look at it.',
    suggestTicket: true,
  },
]

const DEFAULT_REPLY: ChatReply = {
  text: 'I am not sure I understood that. Could you tell me which device or app is affected and what you see on the screen? You can also ask to speak to a person at any time.',
  suggestTicket: false,
}

export function getMockChatReply(message: string): ChatReply {
  // Test helper for the error state. Mock mode only.
  if (message.trim().toLowerCase() === '/error') {
    throw new Error('Mock error: the assistant could not be reached.')
  }

  const rule = MOCK_RULES.find((item) => item.pattern.test(message))
  if (!rule) return DEFAULT_REPLY
  return { text: rule.text, suggestTicket: rule.suggestTicket }
}