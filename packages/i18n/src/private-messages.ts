import enCommon from '../messages/en/common.json';
import enDisguise from '../messages/en/disguise.json';
import enAccess from '../messages/en/access.json';
import enExit from '../messages/en/exit.json';
import enVault from '../messages/en/vault.json';
import enExport from '../messages/en/export.json';
import enTriage from '../messages/en/triage.json';
import enAllies from '../messages/en/allies.json';
import enSafetyPlan from '../messages/en/safetyPlan.json';
import enAssistant from '../messages/en/assistant.json';
import enSettings from '../messages/en/settings.json';
import enPartner from '../messages/en/partner.json';
import enReferral from '../messages/en/referral.json';
import amCommon from '../messages/am/common.json';
import amDisguise from '../messages/am/disguise.json';
import amAccess from '../messages/am/access.json';
import amExit from '../messages/am/exit.json';
import amVault from '../messages/am/vault.json';
import amExport from '../messages/am/export.json';
import amTriage from '../messages/am/triage.json';
import amAllies from '../messages/am/allies.json';
import amSafetyPlan from '../messages/am/safetyPlan.json';
import amAssistant from '../messages/am/assistant.json';
import amSettings from '../messages/am/settings.json';
import amPartner from '../messages/am/partner.json';
import amReferral from '../messages/am/referral.json';
import omCommon from '../messages/om/common.json';
import omDisguise from '../messages/om/disguise.json';
import omAccess from '../messages/om/access.json';
import omExit from '../messages/om/exit.json';
import omVault from '../messages/om/vault.json';
import omExport from '../messages/om/export.json';
import omTriage from '../messages/om/triage.json';
import omAllies from '../messages/om/allies.json';
import omSafetyPlan from '../messages/om/safetyPlan.json';
import omAssistant from '../messages/om/assistant.json';
import omSettings from '../messages/om/settings.json';
import omPartner from '../messages/om/partner.json';
import omReferral from '../messages/om/referral.json';
import type { Locale } from './index';

export const privateMessages = {
  en: {
    common: enCommon,
    disguise: enDisguise,
    access: enAccess,
    exit: enExit,
    vault: enVault,
    export: enExport,
    triage: enTriage,
    allies: enAllies,
    safetyPlan: enSafetyPlan,
    assistant: enAssistant,
    settings: enSettings,
    partner: enPartner,
    referral: enReferral,
  },
  am: {
    common: amCommon,
    disguise: amDisguise,
    access: amAccess,
    exit: amExit,
    vault: amVault,
    export: amExport,
    triage: amTriage,
    allies: amAllies,
    safetyPlan: amSafetyPlan,
    assistant: amAssistant,
    settings: amSettings,
    partner: amPartner,
    referral: amReferral,
  },
  om: {
    common: omCommon,
    disguise: omDisguise,
    access: omAccess,
    exit: omExit,
    vault: omVault,
    export: omExport,
    triage: omTriage,
    allies: omAllies,
    safetyPlan: omSafetyPlan,
    assistant: omAssistant,
    settings: omSettings,
    partner: omPartner,
    referral: omReferral,
  },
} as const;

export function getPrivateMessages(locale: Locale) {
  return privateMessages[locale];
}
