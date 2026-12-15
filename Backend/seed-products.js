// Fills Firestore with the four products the site used to show.
// Run from the Backend folder:   node scripts/seed-products.js
// Safe to run again: a product that already exists is skipped, never overwritten.

import { db, FieldValue } from './database/firestore.js'
import { productsRef } from './database/store.js'

const products = [
  {
    id: 'product-1',
    title: 'SHOT BLAST MACHINES',
    short: 'Capacities 300 kg, 500 kg, 1 T, 2 T, 5 T.',
    image: '/products/product-1.jpg',
    description: [
      'High Efficiency Cleaning',
      'Energy Efficient Operation',
      'Designed to meet specific foundry requirements',
      'High-Performance Blast Wheels – Equipped with powerful drive wheels',
      'Regulates shot flow rate for optimal cleaning and cost efficiency',
      'Ensures a clean working environment by reducing airborne contaminants',
      'Built with manganese steel and wear-resistant liners for longevity',
      'Automated operations with PLC controls for precision and efficiency',
      'Equipped with safety interlocks, emergency stops, and protective shields for operator safety',
    ],
    tables: [
      {
        title: 'Technical Data',
        headers: ['Type', 'KSBM-300', 'KSBM-SA-500', 'KSBM-FA-500', 'KSBM-1000'],
        rows: [
          ['Load Carrying Capacity in Kgs', '300', '500', '500', '1000'],
          ['Cabin Size in mm', '1250 x 1350 x 1500', '1500 x 1500 x 1650', '1500 x 1500 x 1650', '1800 x 1800 x 2000'],
          ['Impeller Wheel', '2 Nos.', '2 Nos.', '2 Nos.', '3 Nos.'],
          ['Impeller Horse Power in HP', '7.5 x 2', '12.5 x 2', '15 x 2', '15 x 3'],
          ['Maximum length of Parts can be cleaned in mm', '1000', '1400', '1400', '1600'],
          ['Diameter of Job Turning Circle in mm', '900', '1200', '1200', '1500'],
          ['Cycle Time (Minutes)', '5 - 7', '5 - 7', '5 - 7', '8 - 10'],
          ['Shot flow / Per min in Kg', '380', '380', '380', '380'],
          ['Total Height of M/C Above Ground Level (A) in mm', '4170', '5630', '5615', '6615'],
          ['Height of M/C Below Ground Level (B) in mm', '750', '2210', '2210', '2500'],
          ['Through put Tonnes / hour', '1.5 to 2', '2.4 to 3', '3 to 3.5', '4.8 to 5.5'],
          ['Total Horse Power Required (HP)', '23', '41.5', '52.50', '67.5'],
          ['Magnetic Separators', '—', '—', '✔', '✔'],
          ['Manganese Plate', '—', '✔', '✔', '✔'],
        ],
        note: 'Optional Accessories: Fully Automatic / Semi Automatic System - Magnetic Separators, Pulse Jet Dust Collector & PLC Control System.',
      },
      {
        title: 'Monorail Conveyor for Shot Blast Machine – Double Door Close Loop',
        headers: ['Model', 'A', 'B'],
        rows: [
          ['KSBM-300', '2940', '5285'],
          ['KSBM-500', '4100', '7110'],
          ['KSBM-1 T', '4500', '7510'],
        ],
      },
      {
        title: 'Monorail Conveyor for Shot Blast Machine – Single Door Close Loop',
        headers: ['Model', 'C', 'D'],
        rows: [
          ['KSBM-300', '2339', '4866'],
          ['KSBM-500', '3488', '6825'],
        ],
      },
      {
        title: 'Monorail Conveyor for Shot Blast Machine – Single Door "H" Type Loop',
        headers: ['Model', 'E', 'F'],
        rows: [
          ['KSBM-300', '3650', '3650'],
          ['KSBM-500', '00', '00'],
        ],
      },
    ],
  },
  {
    id: 'product-2',
    title: 'LADLES',
    short: 'Leading Manufacturer & Exporter of Ladles.',
    image: '/products/product-2.jpg',
    description: [
      'Gearbox is the Heart of the Ladle',
      'In-house Gearbox Mfg. – Complete control over quality & performance',
      'Ensures 100% interchangeability of all parts',
      'Ex-Stock Availability',
      'Special software ensures perfect alignment for smooth operation',
      "Customization Flexibility – Designed and built to suit each customer's requirements",
      'Year after year, customers reorder due to proven performance and dependable service',
      'Major Corporate Customers – Trusted by leading foundries and OEMs across India and abroad',
      '100% inspection with full traceability',
      'Raw Material UT Test and all Welding DP Tests',
      'All ladles manufactured as per IS Standards',
      'Backed by 30+ years of proven expertise in ladles',
    ],
    tables: [
      {
        title: 'Ladle Range',
        headers: ['Ladle Type', 'Capacity Range'],
        rows: [
          ['Lip Pouring Ladle', '300 Kg - 25 Mt'],
          ['Tea Spout Ladles', '150 Kg - 2000 Kg'],
          ['Filter Type Ladle', '100 Kg - 4 Mt'],
          ['SG Treatment cum Pouring Ladle', '300 Kg - 2 Mt'],
          ['Forklift Ladle', '300 Kg - 5 Mt'],
          ['Bottom Pouring Ladle', '500 Kg - 20 Mt'],
          ['Auto Pour Ladle', '500 Kg - 1500 Kg'],
          ['Cored Wire SG Treatment Ladle', '500 - 3000 Kg'],
          ['Ladle Preheaters (Diesel & Gas Fired - LPG & PNG)', '500 Kg to 15 Mt'],
        ],
        note: 'Ladle & Metal Handling Equipment: Hand Shank Ladles, Lip Pouring Ladles, Tea Spout Pouring Ladles, Bottom Pouring Ladles, Drum Type Ladles, SG Treatment Pour Ladles, Cored Wire Ladles, Bail Arms, Only Shell, Ladle Reusable Lining Formers, Ladle Transfer Cars, Ladle Preheaters & Molten Metal Handling Equipment.',
      },
    ],
  },
  {
    id: 'product-3',
    title: 'INTENSIVE MIXERS',
    short: 'Batch capacities from 300 Kg to 1000 Kg.',
    image: '/products/product-3.jpg',
    description: [
      'Sturdy construction ensures durability and long operational life',
      'Easy maintenance designed for preventive and routine upkeep',
      'Inside ceramic lining enhances wear resistance and longevity',
      'Homogeneous sand mixing system leading to superior sand quality with uniform strength',
      'Optimized mixing reduces binder consumption while maintaining high efficiency',
      'Environmental friendly, minimizes dust formation, reducing additive loss and improving workplace cleanliness',
      'Easy access to all wear parts for quick replacement',
      'Fully Automatic Control Panel for precise operations',
      'Auto Water Dosing Panel ensures optimal moisture control',
      'Equipped with a precise Load cell (Weighing) system for accurate batch weighing ensuring consistency in sand preparation',
    ],
    tables: [
      {
        title: 'Technical Data',
        headers: ['Type', 'KIM-1000-120', 'KIM-750-100', 'KIM-600-75', 'KIM-500-40', 'KIM-300-20'],
        rows: [
          ['Dimensions (mm) – A Diameter', '1900', '1900', '1600', '1600', '1300'],
          ['Dimensions (mm) – B Height of Mixer', '4200', '4065', '3870', '3730', '2425'],
          ['Batch Capacity (Max.)', '1000 Kg', '750 Kg', '600 Kg', '500 Kg', '300 Kg'],
          ['Cycle Time', '90 - 120 S', '90 - 120 S', '90 - 120 S', '90 - 120 S', '90 - 120 S'],
          ['Batch / Hour', '36', '36', '36', '36', '30'],
          ['Mixing Rate', '30 T/h', '22.5 T/h', '21 T/h', '18 T/h', '9 T/h'],
          ['Vessel Cap. Used + New Sand', '1.0 M³', '1.0 M³', '0.7 M³', '0.7 M³', '—'],
          ['Mixing Power – Drive Power (HP)', '120', '100', '75', '40', '20'],
          ['Blenders Power – Drive Power (HP) / Number', '30+30', '20+20', '30', '20', '7.5'],
          ['Total Weight: Approx', '12000 Kg', '10500 Kg', '7000 Kg', '5500 Kg', '2500 Kg'],
        ],
        note: 'Optional Accessories: Ceramic Lining, Mechanical Charger, Load Cell System & Control Panel.',
      },
    ],
  },
  {
    id: 'product-4',
    title: 'JOLT SQUEEZE MOULDING MACHINES',
    short: 'KPL range – KPL-2 and KPL-3.',
    image: '/products/product-4.jpg',
    description: [],
    tables: [
      {
        title: 'Over All Dimensions (mm) in KPL Range',
        headers: ['Type', 'A', 'B', 'C', 'D', 'E', 'F', 'G', 'H', 'I', 'J', 'K', 'L', 'M'],
        rows: [
          ['KPL-2', '1425', '780', '755', '540', '360', '510', '790', '455', '455', '960', '660', '50', '510'],
          ['KPL-3', '1790', '950', '975', '640', '375', '640', '1020', '610', '610', '1200', '780', '90', '590'],
        ],
      },
      {
        title: 'Technical Data',
        headers: ['Type', 'KPL-2', 'KPL-3'],
        rows: [
          ['Jolt Capacity # Kgs', '280', '350'],
          ['Squeeze Force # Kgs', '5000', '7200'],
          ['Pattern Drawn mm (In)', '205 (8")', '260 (10")'],
          ['Table Sizes mm (In)', '750 x 535 (29.5" x 21")', '966 x 635 (38" x 25")'],
          ['Max. Size of Mould Box Used mm (In) (ID)', '508 x 508 (20" x 20")', '610 x 710 (24" x 28")'],
          ['Min. Size of Mould Box Used mm (In) (ID)', '406 x 406 (16" x 16")', '530 x 406 (21" x 16")'],
          ['Max. Height of Table to Sq. Plate mm (In)', '390 (15")', '510 (20")'],
          ['Squeeze Plate Adjustment mm (In)', '203 (8")', '200 (8")'],
          ['Squeeze Stroke (mm)', '76 (3")', '100 (4")'],
          ['Table Height From Floor (mm)', '600 (23 1/2")', '635 (25")'],
          ['Free Air Capacity Per Cycle m³', '0.35', '0.41'],
        ],
        note: '* These are outside dimension of moulding box. # At 6.3 kg/cm² air pressure (Kgs). All above given dimensions are approximate.',
      },
    ],
  },
]

async function seed() {
  let added = 0
  let skipped = 0

  for (let i = 0; i < products.length; i++) {
    const p = products[i]
    const ref = productsRef().doc(p.id)
    try {
      // create() fails if the document already exists, so existing products are never overwritten
      await ref.create({
        title: p.title,
        short: p.short,
        image: p.image,
        imagePublicId: null,
        sortOrder: i + 1,
        isActive: true,
        description: p.description,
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

  // Keep the counters in step, so the next product added in the admin panel gets product-5
  // Never lower a counter that is already higher (for example after products were added in the admin panel)
  const counterRef = db.collection('meta').doc('counters')
  await db.runTransaction(async (t) => {
    const snap = await t.get(counterRef)
    const c = snap.exists ? snap.data() : {}
    t.set(
      counterRef,
      {
        productNumber: Math.max(c.productNumber || 0, products.length),
        lastSortOrder: Math.max(c.lastSortOrder || 0, products.length),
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
