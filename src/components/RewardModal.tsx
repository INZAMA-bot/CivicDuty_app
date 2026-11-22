import React, { useState, useEffect } from 'react';
import { useApp } from '../context/AppContext';
import { 
  Gift, 
  Zap, 
  Award, 
  CheckCircle2, 
  X, 
  Building2, 
  HardHat, 
  ShieldCheck, 
  Phone, 
  Globe, 
  Ticket, 
  Send,
  QrCode,
  BadgeCheck,
  CheckCheck,
  Database,
  ExternalLink
} from 'lucide-react';
import { getCountryPerks } from '../data/countryPerks';
import { getCountryGovernanceSchema } from '../data/countryGovernance';
import { savePerkVoucherToCloud } from '../services/firestoreSync';

interface RewardModalProps {
  isOpen: boolean;
  onClose: () => void;
  targetCitizenName?: string;
  targetCitizenPhone?: string;
  postId?: string;
  commentId?: string;
  contractorName?: string;
  entityName?: string;
  contextTitle?: string;
}

export const RewardModal: React.FC<RewardModalProps> = ({
  isOpen,
  onClose,
  targetCitizenName,
  targetCitizenPhone,
  postId,
  commentId,
  contractorName,
  entityName,
  contextTitle,
}) => {
  const { user, activeDeptCountry, logAudit, toast, setPosts, go } = useApp();

  const country = user?.country || activeDeptCountry || 'UG';
  const countryPerks = getCountryPerks(country);
  const gov = getCountryGovernanceSchema(country);

  const resolvedTargetName = targetCitizenName || (country === 'UG' ? 'Inzama Robin' : 'Verified Citizen Scout');
  const resolvedTargetPhone =
    targetCitizenPhone || (country === 'UG' ? '+256 778 277 900 / +256 748 338 796' : gov.samplePhone);

  const [issuerType, setIssuerType] = useState<'individual_vault' | 'entity' | 'contractor'>(
    contractorName
      ? 'contractor'
      : user && user.role !== 'citizen'
      ? 'entity'
      : 'individual_vault'
  );
  const [customContractor, setCustomContractor] = useState(
    contractorName || (country === 'UG' ? 'Seyani Brothers Construction Ltd' : `${gov.countryName} Civil Works Ltd`)
  );
  const [customEntity, setCustomEntity] = useState(entityName || user?.dept_label || 'National Civic Authority');
  const [citizenPatronName, setCitizenPatronName] = useState(user?.name || 'Verified Citizen Patron');

  const [recipient, setRecipient] = useState(`${resolvedTargetName} (${resolvedTargetPhone})`);
  const [selectedPerkId, setSelectedPerkId] = useState(countryPerks.digitalPerks[0]?.id || 'data');
  const [note, setNote] = useState(
    contextTitle
      ? `Appreciation from my Individual Vault for your great post: "${contextTitle}"`
      : 'Thank you for your valuable contribution to our community ledger.'
  );

  const [escrowInventory, setEscrowInventory] = useState<any[]>([]);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const [successData, setSuccessData] = useState<{
    code: string;
    pin?: string;
    perkName: string;
    issuer: string;
    recipient: string;
    fromEscrow: boolean;
    ussdString?: string;
  } | null>(null);

  // Load vault escrow inventory for stock counts
  useEffect(() => {
    if (isOpen) {
      fetch(`/api/perks/vault?country=${country}&status=escrow_unassigned`)
        .then((res) => res.json())
        .then((data) => {
          if (data.success && data.vouchers) {
            setEscrowInventory(data.vouchers);
          }
        })
        .catch(() => {});
    }
  }, [isOpen, country]);

  useEffect(() => {
    if (countryPerks.digitalPerks.length > 0) {
      setSelectedPerkId(countryPerks.digitalPerks[0].id);
    }
  }, [country]);

  useEffect(() => {
    setRecipient(`${resolvedTargetName} (${resolvedTargetPhone || 'Verified Citizen'})`);
  }, [resolvedTargetName, resolvedTargetPhone]);

  useEffect(() => {
    if (contractorName) {
      setIssuerType('contractor');
      setCustomContractor(contractorName);
    }
  }, [contractorName]);

  if (!isOpen) return null;

  const currentPerk = countryPerks.digitalPerks.find((p) => p.id === selectedPerkId) || countryPerks.digitalPerks[0];

  // Check matching pre-funded vouchers in escrow
  const matchingEscrowVouchers = escrowInventory.filter((v) => 
    v.brand.toLowerCase().includes(currentPerk.brand.toLowerCase().split(' ')[0]) ||
    currentPerk.brand.toLowerCase().includes(v.brand.toLowerCase().split(' ')[0])
  );
  const escrowStockCount = matchingEscrowVouchers.length;

  const handleDispatch = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);

    const issuerLabel =
      issuerType === 'individual_vault'
        ? `${citizenPatronName.trim() || 'Citizen Patron'} (Individual Citizen Vault)`
        : issuerType === 'contractor'
        ? `${customContractor.trim() || 'Project Contractor'} (Contractor Vault)`
        : `${customEntity.trim() || 'Public Entity'} (Entity Vault)`;

    let finalCode = currentPerk.code || `PERK-${Math.floor(1000 + Math.random() * 9000)}`;
    let finalPin: string | undefined = undefined;
    let fromEscrow = false;
    let ussdString: string | undefined = undefined;

    try {
      // Attempt to claim pre-funded voucher from Escrow Vault
      const res = await fetch('/api/perks/dispatch-from-vault', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          brand: currentPerk.brand,
          recipientName: resolvedTargetName,
          recipientContact: resolvedTargetPhone,
          dispatchedBy: issuerLabel,
          note: note.trim(),
        }),
      });

      const data = await res.json();
      if (data.success && data.voucher) {
        finalCode = data.voucher.voucherCode;
        finalPin = data.voucher.pin;
        fromEscrow = true;
        ussdString = data.voucher.redemptionUssdString;
        // Persist to Cloud Firestore with vaultType metadata
        savePerkVoucherToCloud({
          ...data.voucher,
          vaultType: issuerType === 'individual_vault' ? 'individual_vault' : issuerType === 'contractor' ? 'contractor_vault' : 'provider_vault',
          jurisdictionLabel: issuerType === 'individual_vault' ? `${citizenPatronName} Personal Vault` : issuerLabel,
        }).catch(() => {});
      }
    } catch {
      // fallback to standard dispatch
    }

    const rewardData = {
      perkName: currentPerk.name,
      perkCode: finalCode,
      brand: currentPerk.brand,
      rewardedBy: issuerLabel,
      rewardedAt: new Date().toISOString(),
      note: note.trim(),
      fromEscrow,
    };

    // If attached to a specific post or comment, update post comments state
    if (postId && typeof setPosts === 'function') {
      setPosts((prevPosts) =>
        prevPosts.map((p) => {
          if (p.id === postId) {
            if (commentId) {
              const updatedComments = (p.comments || []).map((c) =>
                c.id === commentId ? { ...c, reward: rewardData } : c
              );
              return { ...p, comments: updatedComments };
            } else {
              return { ...p, reward: rewardData };
            }
          }
          return p;
        })
      );
    }

    logAudit(
      'PERK_DISPATCH',
      postId || 'ESCROW',
      `${issuerLabel} awarded ${currentPerk.name} voucher (${finalCode})${fromEscrow ? ' [DRAWN FROM PRE-FUNDED VAULT]' : ''} to ${recipient} for wall engagement.`
    );

    toast(`${currentPerk.name} awarded to ${resolvedTargetName}.`, 'emerald');

    setIsSubmitting(false);
    setSuccessData({
      code: finalCode,
      pin: finalPin,
      perkName: currentPerk.name,
      issuer: issuerLabel,
      recipient,
      fromEscrow,
      ussdString,
    });
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/60 dark:bg-slate-950/80 backdrop-blur-md flex items-center justify-center p-4 animate-fade-in overflow-y-auto">
      <div className="bg-white dark:bg-[#161a22] border border-[#e3e6ea] dark:border-[#262b36] rounded-2xl max-w-lg w-full p-5 shadow-2xl relative space-y-4 my-8 text-slate-800 dark:text-slate-100">
        <button
          onClick={() => {
            setSuccessData(null);
            onClose();
          }}
          className="absolute top-4 right-4 text-slate-400 hover:text-slate-700 dark:hover:text-slate-100 p-1.5 rounded-lg bg-slate-100 dark:bg-slate-800/80 hover:bg-slate-200 dark:hover:bg-slate-800 transition-colors"
        >
          <X size={18} />
        </button>

        {!successData ? (
          <form onSubmit={handleDispatch} className="space-y-4">
            <div>
              <div className="flex items-center gap-3 mb-1">
                <span className="p-2.5 rounded-xl bg-amber-600/10 dark:bg-amber-500/10 text-amber-700 dark:text-amber-400 border border-amber-600/20 dark:border-amber-500/20">
                  <Gift size={22} />
                </span>
                <div>
                  <h3 className="text-base font-bold text-slate-900 dark:text-slate-100 flex items-center gap-2">
                    Reward Citizen From Vault
                    <span className="text-[10px] font-mono bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 px-2 py-0.5 rounded border border-slate-200 dark:border-slate-700 font-normal">
                      {countryPerks.countryName}
                    </span>
                  </h3>
                  <p className="text-[11px] font-mono text-slate-500 dark:text-slate-400">
                    Send an instant peer-to-peer utility voucher from your Individual Citizen Vault (or Entity/Contractor Vault).
                  </p>
                </div>
              </div>
            </div>

            {/* Vault Source Toggle: Individual Citizen Vault vs Entity vs Contractor */}
            <div className="space-y-1.5">
              <label className="text-[10px] font-mono text-slate-600 dark:text-slate-400 font-bold uppercase tracking-wider block">
                Select Source Vault
              </label>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                <button
                  type="button"
                  onClick={() => setIssuerType('individual_vault')}
                  className={`p-2.5 rounded-xl border text-left transition-all flex items-center gap-2 cursor-pointer ${
                    issuerType === 'individual_vault'
                      ? 'border-emerald-500 bg-emerald-50/70 dark:bg-emerald-500/10 text-emerald-950 dark:text-emerald-200 font-bold'
                      : 'border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 text-slate-600 dark:text-slate-400'
                  }`}
                >
                  <Award size={15} className={issuerType === 'individual_vault' ? 'text-emerald-600 dark:text-emerald-400 shrink-0' : 'text-slate-400 shrink-0'} />
                  <div className="min-w-0">
                    <div className="text-[10.5px] leading-snug">Individual Vault</div>
                    <div className="text-[8.5px] opacity-75 leading-snug">Peer Tipping</div>
                  </div>
                </button>

                <button
                  type="button"
                  onClick={() => setIssuerType('entity')}
                  className={`p-2.5 rounded-xl border text-left transition-all flex items-center gap-2 cursor-pointer ${
                    issuerType === 'entity'
                      ? 'border-teal-500 bg-teal-50/70 dark:bg-teal-500/10 text-teal-950 dark:text-teal-200 font-bold'
                      : 'border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 text-slate-600 dark:text-slate-400'
                  }`}
                >
                  <Building2 size={15} className={issuerType === 'entity' ? 'text-teal-600 dark:text-teal-400 shrink-0' : 'text-slate-400 shrink-0'} />
                  <div className="min-w-0">
                    <div className="text-[10.5px] leading-snug">Provider / Gov</div>
                    <div className="text-[8.5px] opacity-75 leading-snug">Shop or Desk</div>
                  </div>
                </button>

                <button
                  type="button"
                  onClick={() => setIssuerType('contractor')}
                  className={`p-2.5 rounded-xl border text-left transition-all flex items-center gap-2 cursor-pointer ${
                    issuerType === 'contractor'
                      ? 'border-amber-600/50 bg-amber-600/10 text-amber-950 dark:text-amber-200 font-bold'
                      : 'border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 text-slate-600 dark:text-slate-400'
                  }`}
                >
                  <HardHat size={15} className={issuerType === 'contractor' ? 'text-amber-600 dark:text-amber-400 shrink-0' : 'text-slate-400 shrink-0'} />
                  <div className="min-w-0">
                    <div className="text-[10.5px] leading-snug">Contractor</div>
                    <div className="text-[8.5px] opacity-75 leading-snug">Works Escrow</div>
                  </div>
                </button>
              </div>

              {issuerType === 'individual_vault' ? (
                <div>
                  <label className="text-[9px] font-mono text-slate-600 dark:text-slate-400 block mb-1 font-bold">
                    Your Citizen Patron Name (Individual Vault)
                  </label>
                  <input
                    type="text"
                    value={citizenPatronName}
                    onChange={(e) => setCitizenPatronName(e.target.value)}
                    placeholder={`e.g. ${country === 'UG' ? 'Inzama Robin' : 'Verified Citizen Patron'}`}
                    className="w-full bg-white dark:bg-slate-950 border border-slate-300 dark:border-slate-800 rounded-xl px-3 py-2 text-slate-900 dark:text-slate-100 text-xs focus:outline-none focus:border-emerald-500 font-medium"
                    required
                  />
                </div>
              ) : issuerType === 'contractor' ? (
                <div>
                  <label className="text-[9px] font-mono text-slate-600 dark:text-slate-400 block mb-1 font-bold">Contractor Name / Firm</label>
                  <input
                    type="text"
                    value={customContractor}
                    onChange={(e) => setCustomContractor(e.target.value)}
                    placeholder={`e.g. ${country === 'UG' ? 'Seyani Brothers Construction Ltd' : `${gov.countryName} Civil Works Ltd`}`}
                    className="w-full bg-white dark:bg-slate-950 border border-slate-300 dark:border-slate-800 rounded-xl px-3 py-2 text-slate-900 dark:text-slate-100 text-xs focus:outline-none focus:border-amber-600 font-medium"
                    required
                  />
                </div>
              ) : (
                <div>
                  <label className="text-[9px] font-mono text-slate-600 dark:text-slate-400 block mb-1 font-bold">Shop / Provider / Entity Name</label>
                  <input
                    type="text"
                    value={customEntity}
                    onChange={(e) => setCustomEntity(e.target.value)}
                    placeholder={`e.g. ${gov.utilityAgency.waterName} / ${gov.tier3Short}`}
                    className="w-full bg-white dark:bg-slate-950 border border-slate-300 dark:border-slate-800 rounded-xl px-3 py-2 text-slate-900 dark:text-slate-100 text-xs focus:outline-none focus:border-teal-500 font-medium"
                    required
                  />
                </div>
              )}
            </div>

            {/* Recipient Citizen */}
            <div className="space-y-1">
              <label className="text-[10px] mono text-slate-600 dark:text-slate-400 font-bold uppercase tracking-wider block">
                Citizen Recipient
              </label>
              <input
                type="text"
                value={recipient}
                onChange={(e) => setRecipient(e.target.value)}
                className="w-full bg-white dark:bg-slate-950 border border-slate-300 dark:border-slate-800 rounded-xl px-3 py-2 text-slate-900 dark:text-slate-100 text-xs font-mono focus:outline-none focus:border-amber-600"
                required
              />
            </div>

            {/* Perk Choice */}
            <div className="space-y-1.5">
              <div className="flex items-center justify-between">
                <label className="text-[10px] mono text-slate-600 dark:text-slate-400 font-bold uppercase tracking-wider">
                  Select Digital Perk Voucher
                </label>
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    go('perk_vault');
                  }}
                  className="text-[9px] mono font-bold text-amber-600 dark:text-amber-400 hover:underline flex items-center gap-1"
                >
                  <Database size={10} />
                  <span>Open Sovereign Perk Vault</span>
                  <ExternalLink size={9} />
                </button>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {countryPerks.digitalPerks.map((p) => {
                  const stock = escrowInventory.filter((v) =>
                    v.brand.toLowerCase().includes(p.brand.toLowerCase().split(' ')[0]) ||
                    p.brand.toLowerCase().includes(v.brand.toLowerCase().split(' ')[0])
                  ).length;

                  return (
                    <button
                      key={p.id}
                      type="button"
                      onClick={() => setSelectedPerkId(p.id)}
                      className={`p-2.5 rounded-xl border text-left transition-all relative ${
                        selectedPerkId === p.id
                          ? 'border-amber-600/50 bg-amber-600/10 text-amber-950 dark:text-amber-200 font-bold shadow-xs'
                          : 'border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 text-slate-700 dark:text-slate-400 hover:border-slate-300 dark:hover:border-slate-700'
                      }`}
                    >
                      <div className="text-[11px] flex items-center justify-between">
                        <span className="flex items-center gap-1">
                          <Ticket size={11} className="text-amber-600 dark:text-amber-400" />
                          {p.name}
                        </span>
                        {stock > 0 ? (
                          <span className="text-[7.5px] bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 px-1 py-0.5 rounded font-mono font-bold border border-emerald-500/20">
                            {stock} In Vault
                          </span>
                        ) : (
                          <span className="text-[8px] bg-amber-600/15 text-amber-800 dark:text-amber-300 px-1 rounded font-bold">{p.badge}</span>
                        )}
                      </div>
                      <div className="text-[8.5px] opacity-80 mt-0.5">{p.subtext}</div>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Note / Citation */}
            <div className="space-y-1">
              <label className="text-[10px] mono text-slate-600 dark:text-slate-400 font-bold uppercase tracking-wider block">
                Field Cost Reimbursement Citation
              </label>
              <textarea
                rows={2}
                value={note}
                onChange={(e) => setNote(e.target.value)}
                className="w-full bg-white dark:bg-slate-950 border border-slate-300 dark:border-slate-800 rounded-xl p-2.5 text-slate-900 dark:text-slate-100 text-xs resize-none focus:outline-none focus:border-amber-600"
                placeholder="Reason for field cost reimbursement..."
              ></textarea>
            </div>

            {/* Ethical Non-Interference & Anti-Hush-Money Covenant Notice */}
            <div className="p-2.5 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-[10px] text-slate-700 dark:text-slate-300 space-y-1">
              <div className="font-black text-emerald-700 dark:text-emerald-300 flex items-center gap-1.5 uppercase mono text-[9.5px]">
                <CheckCircle2 size={12} className="shrink-0" />
                <span>Ethical Non-Interference Covenant (Anti-Hush-Money Rule)</span>
              </div>
              <p className="leading-snug">
                This voucher is issued strictly as a <strong>Field Evidence &amp; Utility Cost Reimbursement</strong>. Accepting this perk <strong>never</strong> closes, locks, or mutes this ticket—the citizen retains 100% of their right to audit or dispute physical repairs.
              </p>
            </div>

            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full bg-amber-700 hover:bg-amber-600 text-white dark:bg-amber-600 dark:hover:bg-amber-500 font-bold py-3 rounded-xl text-xs uppercase tracking-widest mono transition-all shadow-sm active:scale-[0.98] flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60"
            >
              <Send size={14} />
              <span>
                {isSubmitting
                  ? 'Dispatching from Escrow...'
                  : escrowStockCount > 0
                  ? `Dispatch Pre-Funded Voucher (${escrowStockCount} in Escrow)`
                  : 'Dispatch Field Cost Voucher to Citizen'}
              </span>
            </button>
          </form>
        ) : (
          <div className="p-4 bg-slate-50 dark:bg-slate-950 rounded-2xl border border-emerald-500/40 text-center space-y-3 animate-fade-in">
            <div className="w-12 h-12 rounded-full bg-emerald-500/10 border border-emerald-500/30 flex items-center justify-center text-emerald-600 dark:text-emerald-400 mx-auto">
              <CheckCircle2 size={28} />
            </div>
            <div>
              <div className="flex items-center justify-center gap-1.5 mb-1">
                <span className="chip ch-resolved text-[9px]">Perk Dispatched</span>
                {successData.fromEscrow && (
                  <span className="text-[8px] mono font-bold px-1.5 py-0.5 rounded bg-amber-500/15 text-amber-700 dark:text-amber-300 border border-amber-500/20">
                    Pre-Funded Escrow
                  </span>
                )}
              </div>
              <h3 className="text-lg font-black text-slate-900 dark:text-slate-100">{successData.perkName}</h3>
              <p className="text-[11px] mono text-slate-500 dark:text-slate-400 mt-0.5">
                Rewarded to <strong className="text-slate-800 dark:text-slate-200">{successData.recipient}</strong>
              </p>
            </div>

            <div className="bg-white dark:bg-slate-900 p-3 rounded-xl border border-slate-200 dark:border-slate-800 space-y-2 text-xs mono text-left">
              <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-1.5">
                <span className="text-slate-500 text-[10px]">Voucher Authorization Code:</span>
                <span className="text-sm font-black text-amber-700 dark:text-amber-400 tracking-wider">
                  {successData.code}
                </span>
              </div>

              {successData.pin && (
                <div className="flex items-center justify-between text-[11px]">
                  <span className="text-slate-500">Security PIN:</span>
                  <span className="font-bold text-slate-900 dark:text-slate-100">{successData.pin}</span>
                </div>
              )}

              {successData.ussdString && (
                <div className="flex items-center justify-between text-[10px] text-amber-600 dark:text-amber-400">
                  <span>USSD Redeem:</span>
                  <span className="font-bold">{successData.ussdString}</span>
                </div>
              )}

              <div className="text-[9px] text-slate-400 pt-1 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between">
                <span>Issued By: {successData.issuer}</span>
                <span className="text-emerald-600 font-bold">SMS Push Sent</span>
              </div>
            </div>

            <div className="pt-2 flex gap-2">
              <button
                type="button"
                onClick={() => {
                  navigator.clipboard?.writeText(successData.code);
                  toast(`Voucher code ${successData.code} copied!`, 'emerald');
                }}
                className="flex-1 py-2 bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-200 rounded-xl text-xs mono font-bold border border-slate-200 dark:border-slate-700 transition-colors flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <Ticket size={13} className="text-amber-600 dark:text-amber-400" />
                <span>Copy Code</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  setSuccessData(null);
                  onClose();
                }}
                className="flex-1 py-2 bg-slate-900 hover:bg-slate-800 text-white font-bold rounded-xl text-xs mono transition-colors cursor-pointer"
              >
                Done
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
