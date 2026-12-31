import {
  collection,
  doc,
  getDocs,
  getDoc,
  addDoc,
  updateDoc,
  deleteDoc,
  query,
  orderBy,
  serverTimestamp,
  writeBatch,
} from 'firebase/firestore';
import { db, firebaseConfigError, isFirebaseConfigured } from './config';

export const COLLECTION_NAME = 'mascoItems';

export const ITEM_CATEGORIES = [
  'Plumbing',
  'Architectural Hardware',
  'Smart Fixtures',
  'Cabinetry',
  'Industrial',
  'Services',
];

export const ITEM_STATUSES = ['Active', 'Draft', 'Discontinued'];

export const SAMPLE_MASCO_ITEMS = [
  {
    title: 'HydroSense Smart Mixing Valve',
    sku: 'MSC-1042',
    category: 'Smart Fixtures',
    status: 'Active',
    price: 249.99,
    unit: 'unit',
    stockQty: 42,
    location: 'London Distribution Hub',
    summary:
      'Thermostatic smart valve with automated anti-scald protection and real-time flow telemetry.',
    description:
      'Engineered for commercial hospitality and modern residential builds, the HydroSense Smart Mixing Valve combines precision brass machining with low-power flow diagnostics. Integrates seamlessly with building management dashboards to reduce water waste by up to 24%.',
    imageUrl: 'https://live.staticflickr.com/30/56332144_fa3199920a_b.jpg',
    imageQuery: 'modern bathroom faucet',
    tags: ['smart-water', 'commercial', 'eco-rated'],
  },
  {
    title: 'Brushed Steel Concealed Hinge Set',
    sku: 'MSC-2018',
    category: 'Architectural Hardware',
    status: 'Active',
    price: 38.5,
    unit: 'set',
    stockQty: 185,
    location: 'Manchester Warehouse',
    summary:
      'Heavy-duty 3-way adjustable soft-close hinge set rated for 200,000 open/close cycles.',
    description:
      'Precision-milled from 304 stainless steel, this concealed hinge set supports flush-fit cabinetry and acoustic timber doors up to 60 kg. Features micro-adjustment screws for rapid on-site alignment without door removal.',
    imageUrl: 'https://live.staticflickr.com/7636/17102982751_08f8611c3c_b.jpg',
    imageQuery: 'door hinge metal',
    tags: ['stainless-steel', 'soft-close', 'cabinetry'],
  },
  {
    title: 'Modular Kitchen Base Unit (600mm)',
    sku: 'MSC-3090',
    category: 'Cabinetry',
    status: 'Active',
    price: 189.0,
    unit: 'unit',
    stockQty: 27,
    location: 'Birmingham Depot',
    summary:
      'FSC-certified moisture-resistant carcass with tool-free cam locking and adjustable plinth feet.',
    description:
      'Designed to shorten installation time on multi-unit developments, the Modular Kitchen Base Unit arrives flat-packed with pre-drilled shelf pins and high-density edge banding for long-term humidity resistance.',
    imageUrl: 'https://live.staticflickr.com/8047/8142526823_0c9fba36e0_b.jpg',
    imageQuery: 'kitchen cabinet',
    tags: ['fsc-certified', 'modular', 'flat-pack'],
  },
  {
    title: 'Apex Brass Isolation Manifold',
    sku: 'MSC-4115',
    category: 'Plumbing',
    status: 'Active',
    price: 112.0,
    unit: 'unit',
    stockQty: 64,
    location: 'Leeds Regional Store',
    summary:
      'Six-port forged brass manifold with colour-coded shut-off valves for simplified maintenance.',
    description:
      'Ideal for multi-zone hydronic heating and potable water distribution. Each branch features a quarter-turn isolation ball valve and pressure-tested compression collar compliant with UK and EU plumbing standards.',
    imageUrl: 'https://live.staticflickr.com/63/185811819_90418abf3e_b.jpg',
    imageQuery: 'brass plumbing pipes',
    tags: ['forged-brass', 'hydronic', 'multi-zone'],
  },
  {
    title: 'Rapid-Deploy Maintenance Audit',
    sku: 'MSC-SRV-09',
    category: 'Services',
    status: 'Draft',
    price: 450.0,
    unit: 'visit',
    stockQty: 12,
    location: 'UK Nationwide',
    summary:
      'On-site fixture efficiency, leak-risk, and lifecycle compliance assessment by Masco engineers.',
    description:
      'Our certified field engineering team conducts a comprehensive audit of commercial plumbing, hardware wear, and smart-fixture calibration, delivering an actioned cost-saving report within 5 business days.',
    imageUrl: 'https://live.staticflickr.com/7831/40181431423_777a151181_b.jpg',
    imageQuery: 'building engineer inspection',
    tags: ['audit', 'compliance', 'field-service'],
  },
];

function assertDbReady() {
  if (!isFirebaseConfigured || !db) {
    throw new Error(firebaseConfigError || 'Cloud Firestore is unavailable.');
  }
}

function normalizeItem(snapshot) {
  const data = snapshot.data();
  return {
    id: snapshot.id,
    title: data.title || '',
    sku: data.sku || '',
    category: data.category || 'Industrial',
    status: data.status || 'Active',
    price: typeof data.price === 'number' ? data.price : Number(data.price) || 0,
    unit: data.unit || 'unit',
    stockQty:
      typeof data.stockQty === 'number' ? data.stockQty : Number(data.stockQty) || 0,
    location: data.location || '',
    summary: data.summary || '',
    description: data.description || '',
    imageUrl: data.imageUrl || '',
    tags: Array.isArray(data.tags) ? data.tags : [],
    ownerId: data.ownerId || '',
    ownerEmail: data.ownerEmail || '',
    ownerName: data.ownerName || '',
    createdAt: data.createdAt?.toDate ? data.createdAt.toDate() : null,
    updatedAt: data.updatedAt?.toDate ? data.updatedAt.toDate() : null,
  };
}

export async function listItems() {
  assertDbReady();
  const itemsRef = collection(db, COLLECTION_NAME);
  const q = query(itemsRef, orderBy('createdAt', 'desc'));
  const snapshot = await getDocs(q);
  return snapshot.docs.map(normalizeItem);
}

export async function getItemById(id) {
  assertDbReady();
  if (!id) return null;
  const docRef = doc(db, COLLECTION_NAME, id);
  const snapshot = await getDoc(docRef);
  if (!snapshot.exists()) {
    return null;
  }
  return normalizeItem(snapshot);
}

export async function createItem(payload, user) {
  assertDbReady();
  if (!user?.uid) {
    throw new Error('You must be signed in to create a record.');
  }

  const itemsRef = collection(db, COLLECTION_NAME);
  const documentData = {
    title: payload.title.trim(),
    sku: (payload.sku || '').trim().toUpperCase(),
    category: payload.category,
    status: payload.status,
    price: Number(payload.price),
    unit: (payload.unit || 'unit').trim(),
    stockQty: payload.stockQty === '' ? 0 : Number(payload.stockQty),
    location: (payload.location || '').trim(),
    summary: payload.summary.trim(),
    description: payload.description.trim(),
    imageUrl: (payload.imageUrl || '').trim(),
    tags: Array.isArray(payload.tags) ? payload.tags : [],
    ownerId: user.uid,
    ownerEmail: user.email || '',
    ownerName: user.displayName || '',
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  };

  const docRef = await addDoc(itemsRef, documentData);
  return docRef.id;
}

export async function updateItem(id, payload) {
  assertDbReady();
  if (!id) {
    throw new Error('Record ID is required to update.');
  }

  const docRef = doc(db, COLLECTION_NAME, id);
  await updateDoc(docRef, {
    title: payload.title.trim(),
    sku: (payload.sku || '').trim().toUpperCase(),
    category: payload.category,
    status: payload.status,
    price: Number(payload.price),
    unit: (payload.unit || 'unit').trim(),
    stockQty: payload.stockQty === '' ? 0 : Number(payload.stockQty),
    location: (payload.location || '').trim(),
    summary: payload.summary.trim(),
    description: payload.description.trim(),
    imageUrl: (payload.imageUrl || '').trim(),
    tags: Array.isArray(payload.tags) ? payload.tags : [],
    updatedAt: serverTimestamp(),
  });
}

export async function deleteItem(id) {
  assertDbReady();
  if (!id) {
    throw new Error('Record ID is required to delete.');
  }
  const docRef = doc(db, COLLECTION_NAME, id);
  await deleteDoc(docRef);
}

/**
 * Fetches a relevant, CC-licensed image URL from the free Openverse API
 * (no API key required) using the record's imageQuery or title.
 * Falls back to the item's pre-verified relevant imageUrl if the API fails.
 */
async function fetchRelevantImageUrl(item) {
  const queryText = item.imageQuery || item.title;
  const fallback = item.imageUrl || '';

  try {
    const endpoint = `https://api.openverse.org/v1/images/?q=${encodeURIComponent(
      queryText
    )}&page_size=3&extension=jpg`;
    const response = await fetch(endpoint);
    if (!response.ok) return fallback;

    const data = await response.json();
    const match = Array.isArray(data?.results)
      ? data.results.find((result) => result?.url && result.url.startsWith('https://'))
      : null;

    return match?.url || fallback;
  } catch {
    return fallback;
  }
}

/**
 * Seeds sample Masco records owned by the currently authenticated user.
 * Fetches title-relevant image URLs from the free Openverse API.
 * Intended for demo/marker evaluation when the Firestore collection is empty.
 */
export async function seedSampleItems(user) {
  assertDbReady();
  if (!user?.uid) {
    throw new Error('Sign in before loading sample Masco records.');
  }

  const imageUrls = await Promise.all(
    SAMPLE_MASCO_ITEMS.map((sample) => fetchRelevantImageUrl(sample))
  );

  const batch = writeBatch(db);
  const itemsRef = collection(db, COLLECTION_NAME);

  SAMPLE_MASCO_ITEMS.forEach((sample, index) => {
    const { imageQuery: _ignored, ...recordFields } = sample;
    const newDocRef = doc(itemsRef);
    batch.set(newDocRef, {
      ...recordFields,
      imageUrl: imageUrls[index] || sample.imageUrl || '',
      ownerId: user.uid,
      ownerEmail: user.email || '',
      ownerName: user.displayName || '',
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
  });

  await batch.commit();
  return SAMPLE_MASCO_ITEMS.length;
}
