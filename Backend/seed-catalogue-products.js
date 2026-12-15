// Adds the new product families found on the main website (not model variants).
// Run from the Backend folder:   node scripts/seed-catalogue-products.js
// Safe to run again: a product that already exists is skipped, never overwritten.
// Bullet points and images are left empty. Add them later in the admin panel.

import { db, FieldValue } from './database/firestore.js'
import { productsRef } from './database/store.js'

const products = [
  {
    id: 'product-5',
    title: 'COLD BOX CORE SHOOTER',
    short: 'Capacities from 3 kg to 100 kg, in universal, vertical and horizontal parting types.',
    tables: [
      {
        title: 'Models and Capacities',
        headers: ['Model', 'Capacity (kg)'],
        rows: [
          ['KCBCS-3', '3'],
          ['KCBCS-FA-7', '7'],
          ['KCBCS-FA-10', '10'],
          ['KCBCS-FA-15', '15'],
          ['KCBCS-FA-20', '20'],
          ['KCBCS-FA-30', '30'],
          ['KCBCS-FA-50', '50'],
          ['KCBCS-FA-80', '80'],
          ['KCBCS-FA-100', '100'],
        ],
        note: 'Types: Universal System, Vertical Parting System, Horizontal Parting System Machine. Two Station, Three Station and customised machines available.',
      },
    ],
  },
  {
    id: 'product-6',
    title: 'CORE SAND MIXER',
    short: 'Batch capacities from 150 kg to 1 ton, with auto dosing.',
    tables: [
      {
        title: 'Batch Capacities',
        headers: ['Batch capacity'],
        rows: [['150 kg'], ['250 kg'], ['300 kg'], ['350 kg'], ['500 kg'], ['1 ton']],
        note: 'Auto dosing available.',
      },
    ],
  },
  {
    id: 'product-7',
    title: 'CORE OVEN',
    short: 'Standard sizes from 18 inches to 5 by 4 by 3 feet. Customised ovens available.',
    tables: [
      {
        title: 'Oven Sizes',
        headers: ['Size (L x W x H)'],
        rows: [["5' x 4' x 3'"], ["4' x 4' x 3'"], ["3' x 3' x 3'"], ["2' x 2' x 2'"], ['18" x 18" x 18"']],
      },
    ],
  },
  {
    id: 'product-8',
    title: 'SHELL MOULDING MACHINE',
    short: 'Fully automatic and semi automatic models, from 16 x 16 to 20 x 24.',
    tables: [
      {
        title: 'Models',
        headers: ['Model', 'Type'],
        rows: [
          ['KSM-FA-16x16', 'Fully automatic'],
          ['KSM-FA-20x20', 'Fully automatic'],
          ['KSM-FA-20x22', 'Fully automatic'],
          ['KSM-FA-20x24', 'Fully automatic'],
          ['KSM-SA-16x16', 'Semi automatic'],
          ['KSM-SA-20x20', 'Semi automatic'],
          ['KSM-SA-20x22', 'Semi automatic'],
          ['KSM-SA-20x24', 'Semi automatic'],
        ],
      },
    ],
  },
  {
    id: 'product-9',
    title: 'SHELL CORE SHOOTER',
    short: 'Vertical and horizontal parting machines, with top shooting and rollover options.',
    tables: [
      {
        title: 'Models',
        headers: ['Model'],
        rows: [['KSC-FA-VP-300x600'], ['KSC-FA-VP-400x400'], ['KSC-FA-VP-400x600'], ['KSC-FA-VP-500x600']],
        note: 'Types include vertical parting top shooting, core tilting trolley type, horizontal parting top shooting, rollover vertical parting and swing door models.',
      },
    ],
  },
  {
    id: 'product-10',
    title: 'RESIN COATING UNIT',
    short: 'Resin coating mixers with capacities of 75, 150 and 300 kg.',
    tables: [
      {
        title: 'Mixer Capacities',
        headers: ['Capacity'],
        rows: [['75 kg'], ['150 kg'], ['300 kg']],
      },
    ],
  },
  {
    id: 'product-11',
    title: 'SAND DRIER',
    short: 'Sand driers from 500 kg to 10 tons per hour.',
    tables: [
      {
        title: 'Models',
        headers: ['Model'],
        rows: [['KSD-500'], ['KSD-1000'], ['KSD-2000'], ['KSD-3000'], ['KSD-5000'], ['KSD-10000']],
        note: 'Capacities range from 500 kg to 10 T.',
      },
    ],
  },
  {
    id: 'product-12',
    title: 'SAND MULLER',
    short: 'Batch capacities from 150 kg to 1 ton, with optional skip charger.',
    tables: [
      {
        title: 'Models and Capacities',
        headers: ['Model', 'Capacity'],
        rows: [
          ['KMU-150KG', '150 kg'],
          ['KMU-250KG', '250 kg'],
          ['KMU-300KG', '300 kg'],
          ['KMU-500KG', '500 kg'],
          ['KMU-1000KG', '1000 kg'],
        ],
        note: 'Available with skip charger.',
      },
    ],
  },
  {
    id: 'product-13',
    title: 'INSTITUTIONAL CUPOLA',
    short: 'Melting capacities from 1.6 to 6.0 tons per hour, in six models.',
    tables: [
      {
        title: 'Models and Melting Capacity',
        headers: ['Model', 'Melting capacity (ton/hr)'],
        rows: [
          ['KCU-21', '1.6 - 2.0'],
          ['KCU-24', '2.4 - 2.8'],
          ['KCU-27', '2.8 - 3.2'],
          ['KCU-30', '3.2 - 3.5'],
          ['KCU-36', '4.0 - 4.5'],
          ['KCU-42', '5.8 - 6.0'],
        ],
      },
    ],
  },
  {
    id: 'product-14',
    title: 'UNIVERSAL TESTING MACHINE',
    short: 'Maximum capacities from 100 kN to 2000 kN.',
    tables: [
      {
        title: 'Models and Maximum Capacity',
        headers: ['Model', 'Maximum capacity'],
        rows: [
          ['UTE-10', '100 kN'],
          ['UTE-20', '200 kN'],
          ['UTE-40', '400 kN'],
          ['UTE-60', '600 kN'],
          ['UTE-100', '1000 kN'],
          ['UTE-200', '2000 kN'],
        ],
      },
    ],
  },
  {
    id: 'product-15',
    title: 'IMPACT TESTER',
    short: 'Impact testers from 0.5 J to 300 J, including Charpy testing.',
    tables: [
      {
        title: 'Models and Maximum Capacity',
        headers: ['Model', 'Maximum capacity'],
        rows: [
          ['IT-30', '300 J / 168 J'],
          ['IT-30 (D)', '300 J / 168 J'],
          ['IT-30 (ASTM) Charpy Test', '300 J'],
          ['IT-1.5', '15 J'],
          ['IT-0.5', '5 J'],
        ],
      },
    ],
  },
]

async function seed() {
  let added = 0
  let skipped = 0

  for (let i = 0; i < products.length; i++) {
    const p = products[i]
    const sortOrder = 5 + i // continues after the four products already seeded (1 to 4)
    try {
      // create() fails if the document already exists, so existing products are never overwritten
      await productsRef().doc(p.id).create({
        title: p.title,
        short: p.short,
        image: null,
        imagePublicId: null,
        sortOrder,
        isActive: true,
        description: [],
        tables: p.tables.map((t) => ({
          title: t.title,
          note: t.note || '',
          headers: t.headers,
          rowsJson: JSON.stringify(t.rows),
        })),
        createdAt: FieldValue.serverTimestamp(),
        updatedAt: FieldValue.serverTimestamp(),
      })
      added++
      console.log('added', p.id, p.title)
    } catch (err) {
      if (err.code === 6) {
        skipped++
        console.log('skipped (already exists):', p.id)
      } else {
        throw err
      }
    }
  }

  // Keep the counters at the last product number, so the next product added in the admin panel continues the sequence
  const last = products.length + 4
  const counterRef = db.collection('meta').doc('counters')
  await db.runTransaction(async (t) => {
    const snap = await t.get(counterRef)
    const c = snap.exists ? snap.data() : {}
    t.set(
      counterRef,
      {
        productNumber: Math.max(c.productNumber || 0, last),
        lastSortOrder: Math.max(c.lastSortOrder || 0, last),
      },
      { merge: true }
    )
  })

  console.log(`Done. Added ${added}, skipped ${skipped}.`)
}

seed()
  .then(() => process.exit(0))
  .catch((err) => {
    console.error('Seeding failed:', err.message)
    process.exit(1)
  })
