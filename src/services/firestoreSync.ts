import {
  collection,
  doc,
  setDoc,
  getDoc,
  getDocs,
  query,
  where,
  onSnapshot,
  updateDoc,
  deleteDoc,
} from 'firebase/firestore';
import { db, handleFirestoreError, OperationType } from '../lib/firebase';
import {
  Post,
  ClaimedEntityRecord,
  UserProfile,
  CountryCode,
  FiscalVoucher,
  ParishChiefNotification,
  GatewayTransaction,
  EscrowPerkVoucher,
  CdOpsPromotionalAd,
  CompiledWitnessReport,
  TownHallSession,
  TownHallMessage,
  TownHallHandRaise,
} from '../types';
import { INITIAL_POSTS } from '../data/initialData';

function sanitizeWitnessMedia(media?: CompiledWitnessReport['media']) {
  if (!Array.isArray(media) || media.length === 0) return [];
  return media.slice(0, 6).map((m) => {
    const safeUrl =
      m.url && !m.url.startsWith('blob:') && m.url.length <= 250_000
        ? m.url
        : undefined;
    return {
      type: m.type,
      ...(safeUrl ? { url: safeUrl } : {}),
      ...(m.caption ? { caption: m.caption.slice(0, 160) } : {}),
      ...(m.duration ? { duration: m.duration.slice(0, 24) } : {}),
      ...(m.name ? { name: m.name.slice(0, 128) } : {}),
      ...(m.size ? { size: m.size.slice(0, 32) } : {}),
      ...(m.mimeType ? { mimeType: m.mimeType.slice(0, 64) } : {}),
      ...(Array.isArray(m.waveform) ? { waveform: m.waveform.slice(0, 40) } : {}),
    };
  });
}

function sanitizeCompiledReports(reports?: CompiledWitnessReport[]) {
  return (reports || []).slice(0, 50).map((r) => {
    const sanitizedMedia = sanitizeWitnessMedia(r.media);
    return {
      id: r.id,
      citizen_id: r.citizen_id,
      citizen_name: r.anonymous ? 'Verified Citizen' : (r.citizen_name || 'Citizen').slice(0, 128),
      author_profession: (r.author_profession || '').slice(0, 128),
      anonymous: Boolean(r.anonymous),
      title: (r.title || '').slice(0, 200),
      body: (r.body || '').slice(0, 2000),
      gps: r.gps || null,
      ...(sanitizedMedia.length > 0 ? { media: sanitizedMedia } : {}),
      created_at: r.created_at,
      source: r.source || 'web',
      likes: Number(r.likes || 0),
    };
  });
}

function buildPostPayload(post: Post) {
  return {
    id: post.id,
    country: post.country || 'UG',
    dept: post.dept || 'civic_desk',
    lane: post.lane || 'civic',
    citizen_id: post.citizen_id || 'anonymous',
    citizen_name: post.anonymous ? 'Masked Citizen' : (post.citizen_name || 'Citizen'),
    citizen_rank: post.citizen_rank || 'Observer',
    anonymous: Boolean(post.anonymous),
    category: post.category || 'other',
    title: (post.title || 'Civic Dispatch').slice(0, 256),
    body: (post.body || '').slice(0, 4000),
    location: post.location ? post.location.slice(0, 256) : '',
    source: post.source || 'web',
    status: post.status || 'pending',
    gov_status: post.gov_status || post.status || 'pending',
    citizen_satisfied: post.citizen_satisfied ?? null,
    is_corruption: Boolean(post.is_corruption),
    created_at: post.created_at || new Date().toISOString(),
    upvotes: Number(post.upvotes || 0),
    downvotes: Number(post.downvotes || 0),
    author_profession: post.author_profession || '',
    crypto_seal_hash: post.crypto_seal_hash || '',
    compiled_reports: sanitizeCompiledReports(post.compiled_reports),
    compiled_count: Number(post.compiled_count || (post.compiled_reports ? post.compiled_reports.length + 1 : 1)),
    lead_likes: Number(post.lead_likes || 0),
    featured_submission_id: (post.featured_submission_id || 'lead').slice(0, 128),
    escalated: Boolean(post.escalated),
    is_master_dossier: Boolean(post.is_master_dossier),
    is_test_post: Boolean(post.is_test_post),
    merged_from_ids: (post.merged_from_ids || []).slice(0, 50),
    ...(typeof post.rating === 'number' && post.rating >= 1 && post.rating <= 5
      ? { rating: Math.round(post.rating) }
      : {}),
    ...(post.visit_proof ? { visit_proof: post.visit_proof } : {}),
    ...(post.receipt_ref ? { receipt_ref: post.receipt_ref.slice(0, 64) } : {}),
    ...(post.frontline_scout && post.frontline_scout.is_scout
      ? {
          frontline_scout: {
            is_scout: true,
            category: post.frontline_scout.category,
            category_label: (post.frontline_scout.category_label || '').slice(0, 64),
            workstation_name: (post.frontline_scout.workstation_name || '').slice(0, 128),
            stage_id: (post.frontline_scout.stage_id || '').slice(0, 128),
            home_parish: (post.frontline_scout.home_parish || '').slice(0, 64),
            consensus_verified: Boolean(post.frontline_scout.consensus_verified),
            scout_count_at_report: Number(post.frontline_scout.scout_count_at_report || 1),
          },
        }
      : {}),
  };
}

/**
 * Persists a new or updated citizen post to Cloud Firestore,
 * and records an immutable cryptographic audit receipt in /audit_ledger/
 */
export async function savePostToCloud(post: Post): Promise<void> {
  const postPath = `posts/${post.id}`;
  try {
    const postPayload = buildPostPayload(post);

    await setDoc(doc(db, 'posts', post.id), postPayload, { merge: true });

    // If a cryptographic seal hash is present, record in the immutable audit ledger if not already sealed
    if (post.crypto_seal_hash) {
      const receiptId = `receipt_${post.id}`;
      const receiptRef = doc(db, 'audit_ledger', receiptId);
      const existingReceipt = await getDoc(receiptRef);
      if (!existingReceipt.exists()) {
        const auditPayload = {
          ticketId: post.id,
          hash: post.crypto_seal_hash,
          country: post.country || 'UG',
          dept: post.dept || 'civic_desk',
          timestamp: new Date().toISOString(),
        };
        await setDoc(receiptRef, auditPayload);
      }
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, postPath);
  }
}

/**
 * Updates upvotes count on a post in Cloud Firestore.
 * Automatically seeds the post document first if it is an in-memory initial/demo post.
 */
export async function updatePostUpvotesInCloud(
  postId: string,
  upvotes: number,
  fullPost?: Post
): Promise<void> {
  const path = `posts/${postId}`;
  try {
    const docRef = doc(db, 'posts', postId);
    const snap = await getDoc(docRef);
    if (!snap.exists()) {
      const seed = fullPost || INITIAL_POSTS.find((p) => p.id === postId);
      if (seed) {
        await setDoc(docRef, buildPostPayload({ ...seed, upvotes: Number(upvotes) }));
      }
      return;
    }
    await updateDoc(docRef, { upvotes: Number(upvotes) });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

/**
 * Updates downvotes count on a post in Cloud Firestore.
 * Automatically seeds the post document first if it is an in-memory initial/demo post.
 */
export async function updatePostDownvotesInCloud(
  postId: string,
  downvotes: number,
  fullPost?: Post
): Promise<void> {
  const path = `posts/${postId}`;
  try {
    const docRef = doc(db, 'posts', postId);
    const snap = await getDoc(docRef);
    if (!snap.exists()) {
      const seed = fullPost || INITIAL_POSTS.find((p) => p.id === postId);
      if (seed) {
        await setDoc(docRef, buildPostPayload({ ...seed, downvotes: Number(downvotes) }));
      }
      return;
    }
    await updateDoc(docRef, { downvotes: Number(downvotes) });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

/**
 * Updates post status or citizen resolution feedback in Cloud Firestore.
 * Automatically seeds the post document first if it is an in-memory initial/demo post.
 */
export async function updatePostResolutionInCloud(
  postId: string,
  status: string,
  citizenSatisfied: boolean | null,
  fullPost?: Post
): Promise<void> {
  const path = `posts/${postId}`;
  try {
    const docRef = doc(db, 'posts', postId);
    const snap = await getDoc(docRef);
    if (!snap.exists()) {
      const seed = fullPost || INITIAL_POSTS.find((p) => p.id === postId);
      if (seed) {
        await setDoc(
          docRef,
          buildPostPayload({
            ...seed,
            status: status as Post['status'],
            citizen_satisfied: citizenSatisfied,
          })
        );
      }
      return;
    }
    await updateDoc(docRef, {
      status,
      citizen_satisfied: citizenSatisfied,
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

function handleSnapshotError(error: unknown, path: string) {
  const code = (error as any)?.code;
  const msg = error instanceof Error ? error.message : String(error);
  if (code === 'unavailable' || msg.includes('unavailable') || msg.includes('Could not reach Cloud Firestore')) {
    console.info(`[Firestore Real-Time] ${path} resiliently operating in offline cache mode.`);
    return;
  }
  handleFirestoreError(error, OperationType.GET, path);
}

/**
 * Subscribes to real-time updates for posts matching the target country
 */
export function subscribeToPostsFromCloud(
  country: CountryCode | undefined,
  onPostsReceived: (posts: Partial<Post>[]) => void
): () => void {
  const collectionRef = collection(db, 'posts');
  const q = country
    ? query(collectionRef, where('country', '==', country))
    : collectionRef;

  const unsubscribe = onSnapshot(
    q,
    (snapshot) => {
      const cloudPosts: Partial<Post>[] = [];
      snapshot.forEach((docSnap) => {
        cloudPosts.push(docSnap.data() as Partial<Post>);
      });
      onPostsReceived(cloudPosts);
    },
    (error) => {
      handleSnapshotError(error, 'posts');
    }
  );

  return unsubscribe;
}

/**
 * Persists a commercial desk subscription claim to Cloud Firestore
 */
export async function saveClaimToCloud(claim: ClaimedEntityRecord): Promise<void> {
  const claimPath = `claims/${claim.deptId}`;
  try {
    const payload = {
      deptId: claim.deptId,
      country: claim.country || 'UG',
      businessName: claim.businessName.slice(0, 128),
      representativeName: claim.representativeName.slice(0, 128),
      officialEmail: claim.officialEmail.slice(0, 128),
      phone: claim.phone.slice(0, 32),
      role: claim.role.slice(0, 64),
      plan: claim.plan.slice(0, 64),
      claimedAt: claim.claimedAt || new Date().toISOString(),
      verified: Boolean(claim.verified),
      monthlyFee: Number(claim.monthlyFee || 0),
      ...(claim.verification_status ? { verification_status: claim.verification_status } : {}),
      ...(claim.verification_channel ? { verification_channel: claim.verification_channel } : {}),
      ...(claim.settlement_status ? { settlement_status: claim.settlement_status } : {}),
    };
    await setDoc(doc(db, 'claims', claim.deptId), payload, { merge: true });

    // Also update department claimed state with required schema fields
    await setDoc(
      doc(db, 'departments', claim.deptId),
      {
        id: claim.deptId,
        name: claim.businessName.slice(0, 128),
        full: claim.businessName.slice(0, 256),
        country: claim.country || 'UG',
        sla: 48,
        isClaimed: true,
        claimedPlan: claim.plan,
        claimedBy: claim.businessName,
      },
      { merge: true }
    );
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, claimPath);
  }
}

/**
 * Saves or updates citizen profile in Cloud Firestore
 */
export async function saveUserProfileToCloud(profile: UserProfile): Promise<void> {
  const path = `users/${profile.id}`;
  try {
    const payload = {
      id: profile.id,
      country: profile.country || 'UG',
      id_frag: profile.id_frag || '0000',
      display_name: profile.display_name.slice(0, 64),
      civic_score: Number(profile.civic_score || 0),
      rank: profile.rank || 'Observer',
    };
    await setDoc(doc(db, 'users', profile.id), payload, { merge: true });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

/**
 * Phase 3: Persists milestone fiscal release voucher
 */
export async function saveFiscalVoucherToCloud(voucher: FiscalVoucher): Promise<void> {
  const path = `fiscal_vouchers/${voucher.id}`;
  try {
    await setDoc(doc(db, 'fiscal_vouchers', voucher.id), voucher);
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

/**
 * Phase 4: Persists statutory circular notification
 */
export async function saveCircularNotificationToCloud(notif: ParishChiefNotification): Promise<void> {
  const path = `circular_notifications/${notif.id}`;
  try {
    await setDoc(doc(db, 'circular_notifications', notif.id), notif);
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

/**
 * Phase 5: Persists payment gateway transaction
 */
export async function saveGatewayTransactionToCloud(tx: GatewayTransaction): Promise<void> {
  const path = `gateway_transactions/${tx.id}`;
  try {
    await setDoc(doc(db, 'gateway_transactions', tx.id), tx);
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

/**
 * Phase 6: Persists single pre-funded utility perk voucher into Cloud Escrow
 */
export async function savePerkVoucherToCloud(voucher: EscrowPerkVoucher): Promise<void> {
  const path = `perk_vouchers/${voucher.id}`;
  try {
    await setDoc(doc(db, 'perk_vouchers', voucher.id), voucher);
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

/**
 * Phase 6: Batch persists multiple utility perk vouchers to Cloud Escrow
 */
export async function savePerkVoucherBatchToCloud(vouchers: EscrowPerkVoucher[]): Promise<void> {
  try {
    await Promise.all(
      vouchers.map((v) => setDoc(doc(db, 'perk_vouchers', v.id), v))
    );
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, 'perk_vouchers/batch');
  }
}

/**
 * Persists an official disciplinary query or determination to Cloud Firestore
 */
export async function saveOfficialQueryToCloud(queryItem: any): Promise<void> {
  const path = `official_queries/${queryItem.id}`;
  try {
    await setDoc(doc(db, 'official_queries', queryItem.id), queryItem, { merge: true });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

/**
 * Fetches all official queries from Cloud Firestore
 */
export async function fetchOfficialQueriesFromCloud(): Promise<any[]> {
  try {
    const snap = await getDocs(collection(db, 'official_queries'));
    return snap.docs.map((d) => d.data());
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, 'official_queries');
    return [];
  }
}

/**
 * Persists an audit ledger entry to Cloud Firestore (append-only immutable ledger)
 */
export async function saveAuditEntryToCloud(entry: any): Promise<void> {
  const entryId = entry.id || `audit_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`;
  const path = `audit_ledger/${entryId}`;
  try {
    const auditRef = doc(db, 'audit_ledger', entryId);
    const existingSnap = await getDoc(auditRef);
    if (!existingSnap.exists()) {
      await setDoc(auditRef, {
        id: entryId,
        ticketId: String(entry.ticketId || 'SYSTEM').slice(0, 128),
        hash: String(entry.hash || 'SHA256-CD').slice(0, 128),
        country: String(entry.country || 'UG').slice(0, 8),
        dept: String(entry.dept || 'civic_desk').slice(0, 128),
        timestamp: String(entry.timestamp || new Date().toISOString()).slice(0, 64),
      });
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

/**
 * Phase 6: Fetches all perk vouchers from Cloud Escrow
 */
export async function fetchPerkVouchersFromCloud(): Promise<EscrowPerkVoucher[]> {
  try {
    const snap = await getDocs(collection(db, 'perk_vouchers'));
    return snap.docs.map((d) => d.data() as EscrowPerkVoucher);
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, 'perk_vouchers');
    return [];
  }
}

/**
 * Updates a Master Dossier post with compiled witness reports and co-signers in Cloud Firestore.
 * Automatically seeds the post document first if it is an in-memory initial/demo post.
 */
export async function updatePostCompilationInCloud(
  postId: string,
  compiledReports: CompiledWitnessReport[],
  compiledCount: number,
  upvotes: number,
  escalated: boolean,
  mergedFromIds: string[] = [],
  fullPost?: Post
): Promise<void> {
  const path = `posts/${postId}`;
  try {
    const docRef = doc(db, 'posts', postId);
    const snap = await getDoc(docRef);
    if (!snap.exists()) {
      const seed = fullPost || INITIAL_POSTS.find((p) => p.id === postId);
      if (seed) {
        await setDoc(
          docRef,
          buildPostPayload({
            ...seed,
            compiled_reports: compiledReports,
            compiled_count: Number(compiledCount),
            upvotes: Number(upvotes),
            escalated: Boolean(escalated),
            is_master_dossier: true,
            merged_from_ids: mergedFromIds,
          })
        );
      }
      return;
    }
    await updateDoc(docRef, {
      compiled_reports: sanitizeCompiledReports(compiledReports),
      compiled_count: Number(compiledCount),
      upvotes: Number(upvotes),
      escalated: Boolean(escalated),
      is_master_dossier: true,
      merged_from_ids: mergedFromIds.slice(0, 50),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

/**
 * Updates Master Dossier per-submission likes and active featured submission ID in Cloud Firestore.
 */
export async function updateDossierSubmissionLikesInCloud(
  postId: string,
  leadLikes: number,
  compiledReports: CompiledWitnessReport[],
  featuredSubmissionId: string,
  fullPost?: Post
): Promise<void> {
  const path = `posts/${postId}`;
  try {
    const docRef = doc(db, 'posts', postId);
    const snap = await getDoc(docRef);
    const sanitizedReports = sanitizeCompiledReports(compiledReports);

    if (!snap.exists()) {
      const seed = fullPost || INITIAL_POSTS.find((p) => p.id === postId);
      if (seed) {
        await setDoc(
          docRef,
          buildPostPayload({
            ...seed,
            lead_likes: Number(leadLikes),
            compiled_reports: sanitizedReports,
            featured_submission_id: featuredSubmissionId,
          })
        );
      }
      return;
    }

    await updateDoc(docRef, {
      lead_likes: Number(leadLikes),
      compiled_reports: sanitizedReports,
      featured_submission_id: (featuredSubmissionId || 'lead').slice(0, 128),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

/**
 * Deletes a merged duplicate post from Cloud Firestore if it exists in Cloud Firestore
 */
export async function deletePostFromCloud(postId: string): Promise<void> {
  const path = `posts/${postId}`;
  try {
    const docRef = doc(db, 'posts', postId);
    const snap = await getDoc(docRef);
    if (!snap.exists()) return;
    await deleteDoc(docRef);
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

/**
 * Persists a CD-Ops Promotional Ad to Cloud Firestore for real-time citizen feed broadcasting
 */
export async function savePromotionalAdToCloud(ad: CdOpsPromotionalAd): Promise<void> {
  const path = `promotional_ads/${ad.id}`;
  try {
    const payload = {
      id: ad.id.slice(0, 128),
      title: ad.title.slice(0, 256),
      category: ad.category,
      categoryLabel: ad.categoryLabel.slice(0, 128),
      tagline: ad.tagline.slice(0, 256),
      summary: ad.summary.slice(0, 2000),
      imageSrc: ad.imageSrc.slice(0, 512),
      callToAction: ad.callToAction.slice(0, 128),
      ctaType: ad.ctaType,
      ctaValue: (ad.ctaValue || '').slice(0, 128),
      specs: (ad.specs || '').slice(0, 512),
      sponsorName: ad.sponsorName.slice(0, 128),
      targetAudience: ad.targetAudience.slice(0, 128),
      published: Boolean(ad.published),
      postedAt: ad.postedAt.slice(0, 64),
      highlights: (ad.highlights || []).slice(0, 10),
      impressions: Number(ad.impressions || 0),
      clicks: Number(ad.clicks || 0),
    };
    await setDoc(doc(db, 'promotional_ads', ad.id), payload, { merge: true });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

/**
 * Deletes a CD-Ops Promotional Ad from Cloud Firestore
 */
export async function deletePromotionalAdFromCloud(adId: string): Promise<void> {
  const path = `promotional_ads/${adId}`;
  try {
    await deleteDoc(doc(db, 'promotional_ads', adId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

/**
 * Subscribes to real-time updates for CD-Ops Promotional Ads across all connected devices
 */
export function subscribeToPromotionalAdsFromCloud(
  onAdsReceived: (ads: CdOpsPromotionalAd[]) => void
): () => void {
  const collectionRef = collection(db, 'promotional_ads');
  const unsubscribe = onSnapshot(
    collectionRef,
    (snapshot) => {
      const cloudAds: CdOpsPromotionalAd[] = [];
      snapshot.forEach((docSnap) => {
        cloudAds.push(docSnap.data() as CdOpsPromotionalAd);
      });
      onAdsReceived(cloudAds);
    },
    (error) => {
      handleSnapshotError(error, 'promotional_ads');
    }
  );
  return unsubscribe;
}

/**
 * Persists a live Town Hall / Baraza broadcast session to Cloud Firestore
 */
export async function saveTownHallToCloud(th: TownHallSession): Promise<void> {
  const path = `townhalls/${th.id}`;
  try {
    const payload = {
      id: th.id,
      country: th.country || 'UG',
      title: th.title.slice(0, 256),
      host_name: th.host_name.slice(0, 128),
      host_title: (th.host_title || 'Civic Moderator').slice(0, 128),
      dept_name: (th.dept_name || 'Public Desk').slice(0, 128),
      topic_tag: th.topic_tag.slice(0, 64),
      listeners_count: Number(th.listeners_count || 1),
      is_live: Boolean(th.is_live),
      has_video: Boolean(th.has_video),
      broadcast_mode: th.broadcast_mode || 'video_stage',
      video_stream_label: (th.video_stream_label || '').slice(0, 128),
      pinned_evidence_title: (th.pinned_evidence_title || '').slice(0, 256),
      pinned_evidence_badge: (th.pinned_evidence_badge || '').slice(0, 128),
      pinned_evidence_url: (th.pinned_evidence_url || '').slice(0, 512),
      created_at: th.created_at || new Date().toISOString(),
      scheduled_at: (th.scheduled_at || '').slice(0, 64),
      speakers: (th.speakers || []).map((sp) => ({
        name: sp.name.slice(0, 128),
        role: sp.role.slice(0, 128),
        speaking: Boolean(sp.speaking),
        video_on: Boolean(sp.video_on),
        camera_label: (sp.camera_label || '').slice(0, 64),
        is_muted: Boolean(sp.is_muted),
      })),
    };
    await setDoc(doc(db, 'townhalls', th.id), payload, { merge: true });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

/**
 * Updates an active Town Hall session in Cloud Firestore
 */
export async function updateTownHallInCloud(
  townHallId: string,
  updates: Partial<TownHallSession>
): Promise<void> {
  const path = `townhalls/${townHallId}`;
  try {
    await updateDoc(doc(db, 'townhalls', townHallId), updates as any);
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

/**
 * Deletes or concludes a Town Hall session from Cloud Firestore
 */
export async function deleteTownHallFromCloud(townHallId: string): Promise<void> {
  const path = `townhalls/${townHallId}`;
  try {
    await deleteDoc(doc(db, 'townhalls', townHallId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

/**
 * Subscribes in real-time to active Town Hall broadcast sessions by Country
 */
export function subscribeToTownHallsFromCloud(
  country: CountryCode,
  onTownHallsReceived: (sessions: TownHallSession[]) => void
): () => void {
  const q = query(collection(db, 'townhalls'), where('country', '==', country));
  const unsubscribe = onSnapshot(
    q,
    (snapshot) => {
      const halls: TownHallSession[] = [];
      snapshot.forEach((docSnap) => {
        halls.push(docSnap.data() as TownHallSession);
      });
      onTownHallsReceived(halls);
    },
    (error) => {
      handleSnapshotError(error, 'townhalls');
    }
  );
  return unsubscribe;
}

/**
 * Submits a citizen floor question, transcript, or evidence badge in real-time
 */
export async function sendTownHallMessageToCloud(
  townHallId: string,
  msg: Omit<TownHallMessage, 'id'> & { id?: string }
): Promise<void> {
  const msgId = msg.id || `msg-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
  const path = `townhalls/${townHallId}/messages/${msgId}`;
  try {
    const payload = {
      id: msgId,
      townHallId,
      sender: msg.sender.slice(0, 128),
      text: msg.text.slice(0, 2000),
      time: msg.time || 'Just now',
      mediaBadge: (msg.mediaBadge || '').slice(0, 128),
      mediaUrl: (msg.mediaUrl || '').slice(0, 512),
      created_at: msg.created_at || new Date().toISOString(),
    };
    await setDoc(doc(db, 'townhalls', townHallId, 'messages', msgId), payload);
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

/**
 * Subscribes to real-time floor contributions in a specific Town Hall
 */
export function subscribeToTownHallMessagesFromCloud(
  townHallId: string,
  onMessagesReceived: (messages: TownHallMessage[]) => void
): () => void {
  const collRef = collection(db, 'townhalls', townHallId, 'messages');
  const unsubscribe = onSnapshot(
    collRef,
    (snapshot) => {
      const msgs: TownHallMessage[] = [];
      snapshot.forEach((docSnap) => {
        msgs.push(docSnap.data() as TownHallMessage);
      });
      msgs.sort((a, b) => new Date(a.created_at).getTime() - new Date(b.created_at).getTime());
      onMessagesReceived(msgs);
    },
    (error) => {
      handleSnapshotError(error, `townhalls/${townHallId}/messages`);
    }
  );
  return unsubscribe;
}

/**
 * Sets or updates a citizen's hand raise / speaking status in the town hall
 */
export async function setTownHallHandRaiseInCloud(
  townHallId: string,
  hand: TownHallHandRaise
): Promise<void> {
  const path = `townhalls/${townHallId}/hands/${hand.id}`;
  try {
    const payload = {
      id: hand.id,
      townHallId,
      userId: hand.userId.slice(0, 128),
      userName: hand.userName.slice(0, 128),
      userRole: (hand.userRole || 'Citizen').slice(0, 128),
      status: hand.status,
      hasMic: Boolean(hand.hasMic),
      hasVideo: Boolean(hand.hasVideo),
      raised_at: hand.raised_at || new Date().toISOString(),
    };
    await setDoc(doc(db, 'townhalls', townHallId, 'hands', hand.id), payload, { merge: true });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

/**
 * Removes a hand raise from the queue
 */
export async function deleteTownHallHandInCloud(
  townHallId: string,
  handId: string
): Promise<void> {
  const path = `townhalls/${townHallId}/hands/${handId}`;
  try {
    await deleteDoc(doc(db, 'townhalls', townHallId, 'hands', handId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

/**
 * Subscribes to the real-time hand raise queue for stage floor management
 */
export function subscribeToTownHallHandsFromCloud(
  townHallId: string,
  onHandsReceived: (hands: TownHallHandRaise[]) => void
): () => void {
  const collRef = collection(db, 'townhalls', townHallId, 'hands');
  const unsubscribe = onSnapshot(
    collRef,
    (snapshot) => {
      const hands: TownHallHandRaise[] = [];
      snapshot.forEach((docSnap) => {
        hands.push(docSnap.data() as TownHallHandRaise);
      });
      hands.sort((a, b) => new Date(a.raised_at).getTime() - new Date(b.raised_at).getTime());
      onHandsReceived(hands);
    },
    (error) => {
      handleSnapshotError(error, `townhalls/${townHallId}/hands`);
    }
  );
  return unsubscribe;
}

/**
 * Deletes all test posts (is_test_post === true) for a given country when going live
 */
export async function purgeCountryTestPostsInCloud(countryCode: CountryCode): Promise<number> {
  try {
    const q = query(collection(db, 'posts'), where('country', '==', countryCode));
    const snapshot = await getDocs(q);
    let deletedCount = 0;
    const deletions: Promise<void>[] = [];
    snapshot.forEach((docSnap) => {
      const data = docSnap.data();
      if (data?.is_test_post === true) {
        deletedCount += 1;
        deletions.push(deleteDoc(doc(db, 'posts', docSnap.id)));
      }
    });
    if (deletions.length > 0) {
      await Promise.all(deletions);
    }
    return deletedCount;
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `posts/purge/${countryCode}`);
    return 0;
  }
}

/**
 * Persists a public Frontline Scout Workstation / Certified Stage document to Cloud Firestore
 */
export async function saveFrontlineStageToCloud(stage: any): Promise<void> {
  if (!stage?.id) return;
  const stageId = String(stage.id).replace(/[^a-zA-Z0-9_-]/g, '-').slice(0, 128);
  const path = `frontline_stages/${stageId}`;
  try {
    const payload = {
      id: stageId,
      name: String(stage.name || 'Frontline Stage').slice(0, 128),
      normalizedName: String(stage.normalizedName || stage.name || '').toLowerCase().slice(0, 128),
      category: stage.category || 'bodaboda',
      categoryLabel: String(stage.categoryLabel || 'Mobility Stage').slice(0, 64),
      categoryIcon: String(stage.categoryIcon || 'Bike').slice(0, 32),
      country: String(stage.country || 'UG').slice(0, 8),
      district: String(stage.district || 'Kampala').slice(0, 64),
      subcounty: String(stage.subcounty || 'Central').slice(0, 64),
      parish: String(stage.parish || 'Central Ward').slice(0, 64),
      centerGps: stage.centerGps || { lat: 0.3162, lng: 32.5781 },
      scoutCount: Number(stage.scoutCount || 0),
      thresholdRequired: 15,
      isCertified: Boolean(stage.isCertified),
      officialLabel: String(stage.officialLabel || stage.name || '').slice(0, 160),
      ...(stage.certifiedAt ? { certifiedAt: String(stage.certifiedAt).slice(0, 64) } : {}),
      patronSponsorPoolUgx: Math.max(0, Number(stage.patronSponsorPoolUgx || 0)),
      patronCount: Number(stage.patronCount || 0),
      patrons: (Array.isArray(stage.patrons) ? stage.patrons : []).slice(0, 40),
      topScouts: (Array.isArray(stage.topScouts) ? stage.topScouts : []).slice(0, 3),
      members: (Array.isArray(stage.members) ? stage.members : []).slice(0, 150),
      ...(Array.isArray(stage.scarcePerks) ? { scarcePerks: stage.scarcePerks.slice(0, 10) } : {}),
      recentScouts: (Array.isArray(stage.recentScouts) ? stage.recentScouts : []).slice(0, 25),
      updatedAt: new Date().toISOString(),
    };
    await setDoc(doc(db, 'frontline_stages', stageId), payload, { merge: true });
  } catch (error) {
    const code = (error as { code?: string } | null)?.code;
    const msg = error instanceof Error ? error.message : String(error);
    if (code === 'unavailable' || msg.includes('offline') || msg.includes('unavailable')) {
      console.info(`[Firestore Sync] Frontline stage ${stageId} queued locally:`, msg);
      return;
    }
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

/**
 * Subscribes to live Frontline Scout Workstations for a country across devices
 */
export function subscribeToFrontlineStagesFromCloud(
  country: CountryCode,
  onStagesReceived: (stages: any[]) => void
): () => void {
  const q = query(collection(db, 'frontline_stages'), where('country', '==', country));
  const unsubscribe = onSnapshot(
    q,
    (snapshot) => {
      const stages: any[] = [];
      snapshot.forEach((docSnap) => {
        stages.push(docSnap.data());
      });
      onStagesReceived(stages);
    },
    (error) => {
      handleSnapshotError(error, `frontline_stages/${country}`);
    }
  );
  return unsubscribe;
}

