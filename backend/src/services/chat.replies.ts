export type ChatTopic = "Network" | "Hardware" | "Software" | "Account" | "Other";

export interface BotReply {
  text: string;
  suggestTicket: boolean;
  // The topic this message is about, or null when it says nothing about a topic.
  topic: ChatTopic | null;
}

interface Rule {
  pattern: RegExp;
  text: string;
  suggestTicket: boolean;
  topic: ChatTopic | null;
}

// The first rule that matches wins, so the order matters.
const RULES: Rule[] = [
  {
    pattern: /\b(human|person|agent|employee|ticket|escalate|someone)\b/i,
    text: "No problem. This is best handled by our support team. Please create a ticket and an employee will pick it up and reply to you.",
    suggestTicket: true,
    topic: null,
  },
  {
    pattern: /didn'?t help|still|not working|no luck|same problem|did not work/i,
    text: "Sorry that did not fix it. This needs a closer look from our support team. Please create a ticket so an employee can help you directly.",
    suggestTicket: true,
    topic: null,
  },
  {
    pattern: /wi-?fi|network|internet|vpn|connect/i,
    text: "Let us try a few quick fixes for the connection problem:\n1. Turn Wi-Fi off and on again.\n2. Restart your router or modem and wait two minutes.\n3. Forget the network and reconnect to it.\n4. Try another device on the same network to see whether the network or your device is the cause.\n\nDid that help?",
    suggestTicket: false,
    topic: "Network",
  },
  {
    pattern: /password|log ?in|locked|account|2fa|two-factor/i,
    text: 'For sign-in problems, try this:\n1. Use the "Forgot password?" link on the sign-in page.\n2. Check that Caps Lock is off and the email address is spelled correctly.\n3. If your account is locked, wait a few minutes before trying again.\n\nDid that help?',
    suggestTicket: false,
    topic: "Account",
  },
  {
    pattern: /print/i,
    text: "Let us check the printer:\n1. Make sure it is switched on and has paper.\n2. Check that it shows as online in your device settings.\n3. Restart the printer and your computer.\n4. Clear any stuck jobs from the print queue.\n\nDid that help?",
    suggestTicket: false,
    topic: "Hardware",
  },
  {
    pattern: /slow|freez|crash|lag|install|update/i,
    text: "For slow or crashing software, try this:\n1. Close apps you are not using and restart the computer.\n2. Check that your system and the app are up to date.\n3. Free up disk space if the drive is almost full.\n4. Reinstall the app if only that app is affected.\n\nDid that help?",
    suggestTicket: false,
    topic: "Software",
  },
  {
    pattern: /laptop|keyboard|screen|mouse|boot|battery|hardware|monitor/i,
    text: "Hardware problems often need hands-on help. Try these first:\n1. Restart the device and check all cables and power.\n2. Unplug accessories and test one at a time.\n3. Try the device in a different socket or on a different screen.\n\nIf it still happens, please create a ticket so an employee can look at it.",
    suggestTicket: true,
    topic: "Hardware",
  },
];

const DEFAULT_REPLY: BotReply = {
  text: "I am not sure I understood that. Could you tell me which device or app is affected and what you see on the screen? You can also ask to speak to a person at any time.",
  suggestTicket: false,
  topic: null,
};

// TODO (later): replace the body of this function with a call to your n8n
// webhook. The rest of the chat code does not need to change.
export function generateReply(message: string): BotReply {
  const rule = RULES.find((item) => item.pattern.test(message));
  if (!rule) {
    return DEFAULT_REPLY;
  }
  return { text: rule.text, suggestTicket: rule.suggestTicket, topic: rule.topic };
}


// True when the customer asks for a person, or says the first advice did not help.
// These are the first two rules in the list above, so keep them first.
export function needsHuman(message: string): boolean {
  return RULES.slice(0, 2).some((rule) => rule.pattern.test(message));
}

// True when the assistant's own reply tells the customer to create a ticket.
export function replySuggestsTicket(replyText: string): boolean {
  return /\b(create|open|raise|submit)\b[^.\n]{0,40}\bticket\b/i.test(replyText);
}