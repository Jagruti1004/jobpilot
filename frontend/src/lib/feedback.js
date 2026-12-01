// Theme-aware replacements for antd's static `message` / `Modal.confirm`.
// <FeedbackBridge /> (rendered inside antd's <App>) fills these in, so any module can
// `import { message, modal } from '../lib/feedback.js'` and get themed toasts/dialogs.
export let message;
export let modal;
export let notification;

export const setFeedbackApi = (api) => {
  ({ message, modal, notification } = api);
};
