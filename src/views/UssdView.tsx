import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { 
  ChevronLeft, 
  PhoneCall, 
  Radio, 
  Send, 
  CheckCircle2, 
  MessageSquare, 
  Smartphone, 
  Signal, 
  Battery, 
  ShieldAlert,
  Clock,
  ExternalLink,
  Lock,
} from 'lucide-react';
import { Post, CountryCode } from '../types';
import { COUNTRIES, allDepts } from '../data/countries';
import { getCountryGovernanceSchema } from '../data/countryGovernance';
import { SearchableSelect } from '../components/SearchableSelect';
import { isGovernmentDept } from '../utils/geolocation';

export const UssdView: React.FC = () => {
  const { user, selectedCountry, setSelectedCountry, go, toast, addPost, posts, setActivePost, isGovEnabled, getCountrySectorMode, isCdOpsExempt, t } = useApp();
  const isLocked = Boolean(user && !isCdOpsExempt);
  const activeCountry = (isLocked && user?.country ? user.country : selectedCountry || user?.country || 'UG') as CountryCode;
  const countryInfo = COUNTRIES[activeCountry] || COUNTRIES.UG;
  const gov = getCountryGovernanceSchema(activeCountry);
  const isUg = activeCountry === 'UG';
  const govEnabled = isGovEnabled(activeCountry);
  const sectorMode = getCountrySectorMode(activeCountry);
  const [session, setSession] = useState<boolean>(false);
  const [screenText, setScreenText] = useState<string>('');
  const [inputVal, setInputVal] = useState<string>('');
  const [step, setStep] = useState<number>(0);
  const [activeTab, setActiveTab] = useState<'USSD' | 'SMS_INBOX'>('USSD');

  // Staged USSD Reporting Data
  const [ussdCategory, setUssdCategory] = useState<string>('');
  const [ussdParish, setUssdParish] = useState<string>('');
  const [ussdDesc, setUssdDesc] = useState<string>('');
  const [createdTicketId, setCreatedTicketId] = useState<string>('');

  // Simulated SMS Inbox
  const sampleLoc = gov.sampleJurisdictions[0] || countryInfo.name;
  const [smsMessages, setSmsMessages] = useState<Array<{ id: string; sender: string; time: string; text: string; ticketId?: string }>>([
    {
      id: 'sms-1',
      sender: `CIVICDUTY-${gov.codePrefix}`,
      time: '10 mins ago',
      text: `CONFIRMATION: Report #${gov.codePrefix}-8821 received by ${sampleLoc} Works Desk. 48h SLA response deadline active.`,
      ticketId: `${gov.codePrefix}-8821`
    },
    {
      id: 'sms-2',
      sender: `${gov.superadminMinistryShort.toUpperCase()}-ESC`,
      time: 'Yesterday',
      text: `UPDATE: Road maintenance at ${sampleLoc} ${gov.tier1UnitLabel} has been assigned to Contractor. Track progress free on *3030#.`,
      ticketId: `${gov.codePrefix}-102`
    }
  ]);

  const startDial = (_code: string = '*3030#') => {
    setSession(true);
    setStep(1);
    if (govEnabled) {
      setScreenText(
        `${countryInfo.name.toUpperCase()} CIVICDUTY (*3030#)\n1. Report a Problem\n2. Check Post Status\n3. Community Fund Issue\n4. Confirm a Fix\n5. Report Bribery\n0. Exit`
      );
    } else {
      setScreenText(
        `${countryInfo.name.toUpperCase()} PRIVATE DESK (*3030#)\n1. Rate / Report a Business\n2. Track Service Ticket\n3. Verify Loyalty Voucher\n4. Praise Great Service\n0. Exit`
      );
    }
  };

  const handleKeypadPress = (digit: string) => {
    if (!session) {
      if (inputVal.length < 7) {
        setInputVal(prev => prev + digit);
      }
    } else {
      setInputVal(prev => prev + digit);
    }
  };

  const handleSend = () => {
    if (!inputVal.trim()) return;
    const val = inputVal.trim();

    if (step === 1) {
      if (val === '1') {
        setStep(2);
        setScreenText(
          govEnabled
            ? 'SELECT CATEGORY:\n1. Road / Pothole\n2. Water / Borehole\n3. Power Outage\n4. Health Clinic\n5. Primary School\n0. Back'
            : 'SELECT SERVICE SECTOR:\n1. Clinic / Hospital\n2. School / University\n3. Bank / Telecom\n4. Shop / Restaurant\n5. Transport / Utility\n0. Back'
        );
      } else if (val === '2') {
        setStep(10);
        setScreenText(`TRACK TICKET:\nEnter your Ticket ID\n(e.g. USSD-4412 or ${gov.codePrefix}-102):`);
      } else if (val === '3') {
        setStep(20);
        setScreenText(
          govEnabled
            ? 'PARISH DEVELOPMENT MODEL (PDM):\nSelect Grievance Type:\n1. SACCO Fund Delayed\n2. Beneficiary Vetting Fraud\n3. Enterprise Inputs Substandard\n0. Back'
            : 'VERIFY LOYALTY VOUCHER:\nSelect Provider Perk Type:\n1. Clinic Discount Pass\n2. Retail / Cafe Voucher\n3. Transit Commuter Perks\n0. Back'
        );
      } else if (val === '4') {
        setStep(30);
        setScreenText(
          govEnabled
            ? 'CONFIRM FIX:\nEnter Post ID to confirm work is complete:'
            : 'PRAISE GREAT SERVICE:\nEnter Business & Note\n(e.g. City Clinic - fast triage):'
        );
      } else if (val === '5' && govEnabled) {
        setStep(40);
        setScreenText('REPORT BRIBERY (PROTECTED):\nYour identity stays hidden.\nDescribe what happened:');
      } else if (val === '0') {
        setSession(false);
        setStep(0);
      } else {
        toast('Invalid option number', 'amber');
      }
    } else if (step === 2) {
      if (val === '0') {
        startDial('*3030#');
        setInputVal('');
        return;
      }
      // Category selected
      const catMap: Record<string, string> = govEnabled
        ? {
            '1': 'pothole',
            '2': 'water',
            '3': 'power',
            '4': 'health',
            '5': 'education',
          }
        : {
            '1': 'health',
            '2': 'education',
            '3': 'finance',
            '4': 'hospitality',
            '5': 'transport',
          };
      const cat = catMap[val] || 'other';
      setUssdCategory(cat);
      setStep(3);
      setScreenText(
        govEnabled
          ? 'ENTER YOUR LOCATION:\nType District & Parish name\n(e.g. Wakiso, Nansana West):'
          : 'ENTER PROVIDER & AREA:\nType Business Name & Area\n(e.g. City Clinic, Central):'
      );
    } else if (step === 3) {
      // Location entered
      setUssdParish(val);
      setStep(4);
      setScreenText(
        govEnabled
          ? 'DESCRIBE THE PROBLEM:\nShort text (e.g. Deep crater near market entrance):'
          : 'DESCRIBE SERVICE ISSUE:\nShort text (e.g. Billing delay or queue issue):'
      );
    } else if (step === 4) {
      // Description entered -> Finalize report and create real post in the app!
      const finalDesc = val;
      setUssdDesc(finalDesc);
      const newId = 'USSD-' + Math.floor(1000 + Math.random() * 9000);
      setCreatedTicketId(newId);

      const allCountryDepts = allDepts(activeCountry);
      const eligibleDepts = govEnabled
        ? allCountryDepts
        : allCountryDepts.filter((d) => !isGovernmentDept(d));
      const targetDeptObj =
        eligibleDepts.find((d) =>
          ussdCategory === 'water'
            ? d.id.includes('water') || d.id.includes('nwsc')
            : ussdCategory === 'power'
            ? d.id.includes('power') || d.id.includes('umeme') || d.id.includes('kplc')
            : ussdCategory === 'health'
            ? d.category === 'health'
            : ussdCategory === 'education'
            ? d.category === 'education'
            : ussdCategory === 'finance'
            ? d.category === 'finance'
            : ussdCategory === 'hospitality'
            ? d.category === 'hospitality'
            : ussdCategory === 'transport'
            ? d.category === 'transport'
            : govEnabled
            ? d.lane === 'civic'
            : d.lane === 'consumer'
        ) || eligibleDepts[0];
      const targetDept =
        targetDeptObj?.id || (govEnabled ? `${activeCountry.toLowerCase()}_gov` : `${activeCountry.toLowerCase()}_health`);
      const resolvedLane: 'civic' | 'consumer' =
        govEnabled && targetDeptObj && isGovernmentDept(targetDeptObj) ? 'civic' : 'consumer';

      const newPost: Post = {
        id: newId,
        country: activeCountry,
        dept: targetDept,
        lane: resolvedLane,
        territory: {
          district: `${countryInfo.name} District`,
          subcounty: govEnabled ? 'Municipal Desk' : 'Service Area',
          parish: ussdParish || 'Ward Field Unit',
        },
        citizen_id: 'usr-ussd-anon',
        citizen_name: 'USSD Feature Phone Reporter',
        citizen_rank: 'Observer',
        anonymous: true,
        category: (ussdCategory as any) || (govEnabled ? 'pothole' : 'other'),
        title: `[USSD *3030#] ${ussdCategory.toUpperCase()} Report in ${ussdParish}`,
        body: finalDesc,
        location: ussdParish,
        source: 'ussd',
        media: [],
        status: 'pending',
        gov_status: 'pending',
        created_at: new Date().toISOString(),
        comments: [],
        upvotes: 1,
      };

      addPost(newPost);

      // Also notify backend telecom session endpoint
      fetch('/api/ussd/session', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          sessionId: 'SES-' + Date.now(),
          phoneNumber: gov.samplePhone.replace(/\s+/g, ''),
          serviceCode: '*3030#',
          text: `1*${ussdCategory}*${ussdParish}*${finalDesc}`,
        }),
      }).catch(() => {});

      // Add SMS Notification
      const slaHrs = targetDeptObj?.sla || 48;
      const newSms = {
        id: 'sms-' + Date.now(),
        sender: `CIVICDUTY-${gov.codePrefix}`,
        time: 'Just now',
        text: `REPORT CONFIRMED: #${newId} registered with ${targetDeptObj?.name || 'Service Desk'}. ${slaHrs}h response target active. Dial *3030# > 2 to track anytime.`,
        ticketId: newId,
      };
      setSmsMessages(prev => [newSms, ...prev]);

      setStep(5);
      setScreenText(
        `[OK] SUCCESS! Report Registered.\nTicket ID: ${newId}\nResponsible: ${
          govEnabled ? `${gov.tier1Short} & Works Desk` : targetDeptObj?.name || 'Verified Service Desk'
        }\nTarget SLA: ${slaHrs} Hours\nConfirmation SMS sent to your phone.`
      );
      toast(`USSD Ticket #${newId} Registered and Published!`, 'emerald');
    } else if (step === 10) {
      // Ticket Tracking lookup
      const found = posts.find(p => p.id.toUpperCase().includes(val.toUpperCase()));
      if (found) {
        setStep(11);
        setScreenText(
          `STATUS FOR #${found.id}:\nTitle: ${found.title.slice(0, 30)}...\nStatus: ${found.status.toUpperCase()}\nResponses: ${(found.comments || []).length} updates.\nPress 0 to exit.`
        );
      } else {
        setScreenText(`Ticket #${val} not found.\nCheck reference code and retry.\nPress 0 to exit.`);
        setStep(11);
      }
    } else if (step === 20) {
      if (val === '0') {
        startDial('*3030#');
        setInputVal('');
        return;
      }
      if (govEnabled) {
        const pId = `${gov.codePrefix}-` + Math.floor(1000 + Math.random() * 9000);
        setStep(21);
        setScreenText(`[OK] ${gov.fiscalProgramName} Grievance #${pId} Logged.\nTransmitted to ${gov.superadminMinistryShort} Secretariat & ${gov.tier3Short}.\nReference SMS sent.`);
        const newSms = {
          id: 'sms-' + Date.now(),
          sender: isUg ? 'PDM-SECRETARIAT' : `${gov.superadminMinistryShort.toUpperCase()}-FUNDS`,
          time: 'Just now',
          text: `${gov.fiscalProgramName} Grievance #${pId} received. Routed to ${gov.tier3Short}. Tracking active.`,
          ticketId: pId,
        };
        setSmsMessages(prev => [newSms, ...prev]);
      } else {
        const vCode = `PERK-${Math.floor(1000 + Math.random() * 9000)}`;
        const perkLabel = val === '1' ? 'Clinic Discount Pass' : val === '2' ? 'Retail / Cafe Voucher' : 'Transit Commuter Perk';
        setStep(21);
        setScreenText(`[OK] ${perkLabel} Verified.\nVoucher Code: ${vCode}\nShow this SMS at any participating provider desk.\nPress 0 to exit.`);
        setSmsMessages((prev) => [
          {
            id: 'sms-' + Date.now(),
            sender: `PERKS-${gov.codePrefix}`,
            time: 'Just now',
            text: `LOYALTY VOUCHER ${vCode} (${perkLabel}) is ACTIVE for redemption at partner providers.`,
          },
          ...prev,
        ]);
      }
    } else if (step === 30) {
      if (govEnabled) {
        setStep(31);
        setScreenText(`[OK] Ratification Recorded for Ticket #${val}.\nSovereign crypto signature created.\nThank you for verifying your community!`);
      } else {
        const eligibleDepts = allDepts(activeCountry).filter((d) => !isGovernmentDept(d));
        const provider = eligibleDepts[0];
        const pId = 'USSD-PR-' + Math.floor(1000 + Math.random() * 9000);
        addPost({
          id: pId,
          country: activeCountry,
          dept: provider?.id || `${activeCountry.toLowerCase()}_health`,
          lane: 'consumer',
          territory: { district: `${countryInfo.name} District`, subcounty: 'Service Area', parish: 'Local Branch' },
          citizen_id: 'usr-ussd-anon',
          citizen_name: 'USSD Feature Phone Reporter',
          citizen_rank: 'Observer',
          anonymous: true,
          category: 'praise',
          title: `[USSD *3030#] Service Commendation`,
          body: val,
          location: countryInfo.name,
          source: 'ussd',
          media: [],
          status: 'resolved',
          gov_status: 'resolved',
          citizen_satisfied: true,
          created_at: new Date().toISOString(),
          comments: [],
          upvotes: 1,
        });
        setStep(31);
        setScreenText(`[OK] Service Commendation Logged!\nRef: #${pId}\nShared to Verified Providers feed.\nPress 0 to exit.`);
        toast(`Commendation #${pId} published!`, 'emerald');
      }
    } else if (step === 40 && govEnabled) {
      const cId = 'IGG-SEC-' + Math.floor(1000 + Math.random() * 9000);
      setStep(41);
      setScreenText(`[SEALED] Whistleblower Report #${cId} Sealed.\nEncrypted and transferred directly to Inspectorate of Government.\nIdentity strictly concealed.`);
    } else {
      setSession(false);
      setStep(0);
    }
    setInputVal('');
  };

  return (
    <div className="p-4 sm:p-5 space-y-4 animate-fade-in pb-24 max-w-3xl mx-auto text-slate-900 dark:text-slate-100">
      <div className="p-4 sm:p-5 rounded-xl bg-white dark:bg-[#161a22] border border-[#e3e6ea] dark:border-[#262b36] space-y-3">
        <button
          onClick={() => go('feed')}
          className="flex items-center gap-1 text-xs font-mono font-semibold text-slate-600 dark:text-slate-400 hover:text-emerald-600 dark:hover:text-emerald-400 transition-colors cursor-pointer"
        >
          <ChevronLeft size={14} /> Back to Feed
        </button>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-base sm:text-lg font-bold text-slate-900 dark:text-white tracking-tight leading-tight flex items-center gap-1.5 flex-wrap">
              <span className="px-1.5 py-0.5 rounded bg-[#f8f9fa] dark:bg-[#0e1116] border border-[#e3e6ea] dark:border-[#262b36] text-[10px] font-mono font-bold">
                {activeCountry}
              </span>
              <span>{countryInfo.name} Offline Reporting (*3030# &amp; SMS)</span>
              <span className="text-[9px] font-mono font-semibold px-1.5 py-0.5 rounded bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 border border-emerald-500/25">
                NO INTERNET NEEDED
              </span>
              {!govEnabled && (
                <span className="text-[9px] font-mono font-semibold px-1.5 py-0.5 rounded bg-amber-500/10 text-amber-700 dark:text-amber-300 border border-amber-500/25">
                  {sectorMode === 'gov_lapsed' ? 'GOV RENEWAL PENDING · B2B ACTIVE' : 'PRIVATE SECTOR ONLY (B2B)'}
                </span>
              )}
            </h2>
            <p className="text-xs text-slate-600 dark:text-slate-400 mt-1">
              {govEnabled
                ? `Report issues and get updates on any basic phone without mobile data across ${Object.keys(COUNTRIES).length} countries.`
                : `Rate private providers, track service tickets, and redeem loyalty perks on any basic phone in ${countryInfo.name}.`}
            </p>
          </div>
          <div className="min-w-[210px]">
            {isLocked ? (
              <div
                className="px-3 py-2 rounded-lg bg-[#f8f9fa] dark:bg-[#0e1116] border border-[#e3e6ea] dark:border-[#262b36] text-xs font-mono font-semibold text-slate-700 dark:text-slate-200 flex items-center gap-1.5"
                title={t('lockedCountry')}
              >
                <Lock size={12} className="text-emerald-600 dark:text-emerald-400 shrink-0" />
                <span>[{activeCountry}] {countryInfo.name}</span>
              </div>
            ) : (
              <SearchableSelect
                value={activeCountry}
                onChange={(val) => {
                  const c = val as CountryCode;
                  setSelectedCountry(c);
                  setSession(false);
                  setStep(0);
                  toast(`Switched USSD Telecom Gateway to ${COUNTRIES[c]?.name || c}`, 'emerald');
                }}
                ariaLabel="Select Country for USSD Simulator"
                placeholder="Select country..."
                searchPlaceholder="Search nation or code..."
                options={Object.entries(COUNTRIES).map(([cCode, cInfo]) => ({
                  value: cCode,
                  label: `[${cCode}] ${cInfo.name}`,
                  keywords: `${cInfo.name} ${cCode}`,
                }))}
              />
            )}
          </div>
        </div>
      </div>

      {/* Simulator Mode Tabs: Phone Handset vs SMS Inbox */}
      <div className="flex items-center gap-1.5 p-1 bg-[#f1f3f4] dark:bg-[#0e1116] border border-[#e3e6ea] dark:border-[#262b36] rounded-xl">
        <button
          onClick={() => setActiveTab('USSD')}
          className={`flex-1 py-2 px-3 rounded-lg text-xs font-mono font-semibold flex items-center justify-center gap-1.5 transition-colors cursor-pointer ${
            activeTab === 'USSD'
              ? 'bg-white dark:bg-[#161a22] text-slate-900 dark:text-white border border-[#e3e6ea] dark:border-[#262b36] shadow-2xs'
              : 'text-slate-600 dark:text-slate-400'
          }`}
        >
          <Smartphone size={14} />
          <span>Phone Simulator</span>
        </button>

        <button
          onClick={() => setActiveTab('SMS_INBOX')}
          className={`flex-1 py-2 px-3 rounded-lg text-xs font-mono font-semibold flex items-center justify-center gap-1.5 transition-colors cursor-pointer tabular-nums ${
            activeTab === 'SMS_INBOX'
              ? 'bg-white dark:bg-[#161a22] text-slate-900 dark:text-white border border-[#e3e6ea] dark:border-[#262b36] shadow-2xs'
              : 'text-slate-600 dark:text-slate-400'
          }`}
        >
          <MessageSquare size={14} />
          <span>SMS Updates ({smsMessages.length})</span>
        </button>
      </div>

      {activeTab === 'USSD' ? (
        <div className="flex flex-col items-center p-4 sm:p-6 rounded-xl bg-white dark:bg-[#161a22] border border-[#e3e6ea] dark:border-[#262b36]">
          {/* Realistic Nokia/GSM Feature Phone Chassis */}
          <div className="w-full max-w-[340px] bg-[#0e1116] border-2 border-[#262b36] rounded-[32px] p-4 shadow-xl space-y-3.5 text-white">
            {/* Top Phone Speaker Grille */}
            <div className="w-12 h-1.5 bg-[#262b36] rounded-full mx-auto" />

            {/* GSM Status Bar */}
            <div className="flex items-center justify-between px-2 text-[9px] font-mono text-slate-400">
              <div className="flex items-center gap-1 font-semibold">
                <Signal size={10} className="text-emerald-400" />
                <span>GSM TELECOM · {activeCountry}</span>
              </div>
              <div className="flex items-center gap-1 font-semibold">
                <span>100%</span>
                <Battery size={11} className="text-emerald-400" />
              </div>
            </div>

            {/* LCD Screen Display */}
            <div className="bg-[#0f2d1e] border border-emerald-800/80 rounded-xl p-3 min-h-[160px] flex flex-col justify-between shadow-inner font-mono">
              {!session ? (
                <div className="py-5 text-center space-y-2">
                  <p className="text-[11px] font-bold text-emerald-300">CIVICDUTY {countryInfo.name.toUpperCase()}</p>
                  <p className="text-xs font-bold text-emerald-400 tracking-wider">
                    {inputVal || 'Enter *3030#'}
                  </p>
                  <p className="text-[9px] text-emerald-500/80">Press DIAL to connect</p>
                </div>
              ) : (
                <div className="space-y-2">
                  <div className="text-[11px] text-emerald-300 font-semibold leading-relaxed whitespace-pre-wrap">
                    {screenText}
                  </div>
                  {step !== 5 && step !== 11 && step !== 21 && step !== 31 && step !== 41 && (
                    <div className="pt-2 border-t border-emerald-800/60 flex items-center gap-1 text-xs">
                      <span className="text-emerald-500 font-bold">&gt;</span>
                      <span className="text-white font-bold">{inputVal}</span>
                      <span className="w-1.5 h-3.5 bg-emerald-400 inline-block" />
                    </div>
                  )}
                </div>
              )}

              <div className="flex justify-between items-center text-[8.5px] text-emerald-500 font-semibold pt-2 border-t border-emerald-900/60">
                <span>{session ? 'REPLY' : 'MENU'}</span>
                <span>{session ? 'CLEAR' : 'EXIT'}</span>
              </div>
            </div>

            {/* Action Call & End Buttons */}
            <div className="grid grid-cols-2 gap-3 pt-1">
              <button
                onClick={() => {
                  if (!session) startDial(inputVal || '*3030#');
                  else handleSend();
                }}
                className="py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-semibold text-xs font-mono flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
              >
                <PhoneCall size={12} />
                <span>{session ? 'SEND / OK' : 'DIAL *3030#'}</span>
              </button>

              <button
                onClick={() => {
                  setSession(false);
                  setStep(0);
                  setInputVal('');
                  setScreenText('');
                }}
                className="py-2.5 rounded-xl bg-rose-700 hover:bg-rose-600 text-white font-semibold text-xs font-mono flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
              >
                <span>END CALL</span>
              </button>
            </div>

            {/* Hardware Numeric Keypad */}
            <div className="grid grid-cols-3 gap-2 pt-1">
              {[
                { k: '1', sub: '' },
                { k: '2', sub: 'ABC' },
                { k: '3', sub: 'DEF' },
                { k: '4', sub: 'GHI' },
                { k: '5', sub: 'JKL' },
                { k: '6', sub: 'MNO' },
                { k: '7', sub: 'PQRS' },
                { k: '8', sub: 'TUV' },
                { k: '9', sub: 'WXYZ' },
                { k: '*', sub: '' },
                { k: '0', sub: '+' },
                { k: '#', sub: '' },
              ].map((key) => (
                <button
                  key={key.k}
                  onClick={() => handleKeypadPress(key.k)}
                  className="py-2 rounded-xl bg-[#161a22] hover:bg-[#1e232d] border border-[#262b36] text-slate-100 flex flex-col items-center justify-center transition-colors cursor-pointer"
                >
                  <span className="text-sm font-bold font-mono leading-none">{key.k}</span>
                  {key.sub && <span className="text-[7px] text-slate-400 font-semibold leading-none mt-0.5">{key.sub}</span>}
                </button>
              ))}
            </div>
          </div>
        </div>
      ) : (
        /* SMS Inbox View */
        <div className="space-y-3">
          <div className="p-4 rounded-xl bg-white dark:bg-[#161a22] border border-[#e3e6ea] dark:border-[#262b36] space-y-1.5">
            <h4 className="text-xs font-bold text-slate-900 dark:text-white uppercase tracking-wider font-mono flex items-center gap-1.5">
              <MessageSquare size={13} className="text-emerald-600 dark:text-emerald-400" />
              <span>SMS Updates Preview</span>
            </h4>
            <p className="text-xs text-slate-600 dark:text-slate-400">
              Citizens receive free SMS updates for every report, response deadline, and confirmed fix.
            </p>
          </div>

          <div className="space-y-2">
            {smsMessages.map((sms) => (
              <div
                key={sms.id}
                className="p-4 rounded-xl bg-white dark:bg-[#161a22] border border-[#e3e6ea] dark:border-[#262b36] space-y-1.5"
              >
                <div className="flex items-center justify-between text-[10px] font-mono font-semibold">
                  <span className="text-emerald-600 dark:text-emerald-400">{sms.sender}</span>
                  <span className="text-slate-500">{sms.time}</span>
                </div>
                <p className="text-xs text-slate-800 dark:text-slate-200 leading-relaxed">
                  {sms.text}
                </p>
                {sms.ticketId && (
                  <div className="pt-1 flex justify-end">
                    <button
                      onClick={() => {
                        const target = posts.find(p => p.id === sms.ticketId);
                        if (target) {
                          setActivePost(target);
                          go('post_detail');
                        } else {
                          toast(`Ticket #${sms.ticketId} located on national registry`, 'emerald');
                        }
                      }}
                      className="text-[10.5px] font-semibold font-mono text-emerald-600 dark:text-emerald-400 hover:underline flex items-center gap-1 cursor-pointer"
                    >
                      <span>View Post</span>
                      <ExternalLink size={10} />
                    </button>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
