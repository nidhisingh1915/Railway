/**
 * Agency Brands Configuration
 * 
 * Add/remove brands here. Each brand needs:
 *   - id: Fermat org ID
 *   - name: Display name
 *   - gm: Growth Manager name
 *   - vertical: Industry vertical
 *   - logo: URL or null (will show initials fallback)
 *   - website: Brand website
 */

const AGENCY_BRANDS = [
  {
    id: "60cc7ebd-8366-4caf-ac7c-02b73e7c1f39",
    name: "Medterra",
    gm: "Agency",
    vertical: "Health & Wellness",
    logo: null,
    website: "medterracbd.com"
  },
  {
    id: "91a83a7a-6114-4fa3-9b87-a8a0975e0065",
    name: "Vena",
    gm: "Agency",
    vertical: "Health & Wellness",
    logo: null,
    website: "venacbd.com"
  },
  {
    id: "cbb79851-31a3-48c9-9075-b48ca5af6a80",
    name: "Livingood Daily",
    gm: "Agency",
    vertical: "Health & Wellness",
    logo: null,
    website: "store.drlivingood.com"
  },
  {
    id: "6d5f0a4f-4e62-4337-933a-c66feb0f5296",
    name: "Dr. Stephanie's",
    gm: "Agency",
    vertical: "Health & Wellness",
    logo: null,
    website: "drstephanies.com"
  },
  {
    id: "d29d907d-c5de-4544-8909-9bacdc488c65",
    name: "Organics Nature",
    gm: "Agency",
    vertical: "Health & Wellness",
    logo: null,
    website: "organicsnature.co"
  },
  {
    id: "5b2e0b76-a9c9-44bc-b7a5-35637caafab0",
    name: "The Proactiv Company",
    gm: "Agency",
    vertical: "Beauty & Fitness",
    logo: null,
    website: "proactiv.com"
  },
  {
    id: "35845b70-d5ef-4dbf-83cf-e9f327662c17",
    name: "Medik8",
    gm: "Agency",
    vertical: "Beauty & Fitness",
    logo: null,
    website: "us.medik8.com"
  },
  {
    id: "678afdff-415b-4a00-9173-51ae83bfcb1d",
    name: "New Era Cap",
    gm: "Agency",
    vertical: "Apparel",
    logo: null,
    website: "neweracap.com"
  },
  {
    id: "508e7756-81aa-48b1-bbf5-765d2e8f1eb9",
    name: "Westmore Beauty",
    gm: "Agency",
    vertical: "Beauty & Fitness",
    logo: null,
    website: "westmorebeauty.com"
  },
  {
    id: "bccfd901-382b-43df-81d3-a1b42c01a96b",
    name: "G Fuel",
    gm: "Agency",
    vertical: "Food & Beverage",
    logo: null,
    website: "gfuel.com"
  },
  {
    id: "2bcb0515-e604-4f8e-ab12-ca2c865ef071",
    name: "BROC SHOT",
    gm: "Agency",
    vertical: "Health",
    logo: null,
    website: "brocshot.com"
  },
  {
    id: "23db8640-e766-47c8-b6d2-d904fd5cf500",
    name: "Picklin",
    gm: "Agency",
    vertical: "Food & Beverage",
    logo: null,
    website: "startpicklin.com"
  },
  {
    id: "9de5effe-2892-4553-b8f3-195b82b7a3dd",
    name: "Murad",
    gm: "Agency",
    vertical: "Beauty & Fitness",
    logo: null,
    website: "murad.com"
  },
  {
    id: "71eacb19-d9be-49b5-8f62-a92cca5b83b5",
    name: "Suppgrade Labs",
    gm: "Agency",
    vertical: "Health",
    logo: null,
    website: "shopsuppgradelabs.com"
  }
];

// Get all unique GMs
const ALL_GMS = [...new Set(AGENCY_BRANDS.map(b => b.gm))];

// Get all unique verticals
const ALL_VERTICALS = [...new Set(AGENCY_BRANDS.map(b => b.vertical))];

module.exports = { AGENCY_BRANDS, ALL_GMS, ALL_VERTICALS };
