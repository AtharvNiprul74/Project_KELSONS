// Product categories as listed on the website. Keep the ids in step with Backend/utils/categories.js.
const categories = [
  { id: 'green-sand-plants', name: 'Green Sand Plants', blurb: 'Sand preparation plants for green sand moulding.' },
  { id: 'green-sand-mixers', name: 'Green Sand Mixers', blurb: 'Sand preparation equipment, including intensive mixers and sand mullers.' },
  { id: 'jolt-squeeze', name: 'Jolt Squeeze Moulding Machines', blurb: 'Moulding machines for consistent, high-quality moulds.' },
  { id: 'moulding-boxes', name: 'Moulding Boxes & Pallet Car', blurb: 'Moulding boxes and pallet cars for the moulding line.' },
  { id: 'core-shop', name: 'Core Shop Equipments', blurb: 'Cold box core shooters, shell core shooters, shell moulding machines, resin coating plants and high speed sand mixers.' },
  { id: 'melting', name: 'Melting Equipments', blurb: 'Ladles from 100 kg to 30 tons, ladle handlers and ladle preheaters.' },
  { id: 'metal-handling', name: 'Metal Handling Equipments', blurb: 'Equipment designed for a seamless and effortless handling experience.' },
  { id: 'fettling', name: 'Fettling Equipments', blurb: 'Shot blasting machines, pedestal grinders, swing frame grinders, cut off grinders, belt grinders and knock off hammers.' },
  { id: 'sand-testing', name: 'Sand Testing Equipments', blurb: 'Equipment for testing foundry sand.' },
  { id: 'metal-testing', name: 'Metal Testing Equipments', blurb: 'Universal testing machines and impact testers.' },
  { id: 'lip-pouring', name: 'Lip Pouring Motorized Ladles', blurb: 'Motorised lip pouring ladles for controlled pouring.' },
]

export const categoryName = (id) => {
  const c = categories.find((x) => x.id === id)
  return c ? c.name : 'Other'
}

export default categories
