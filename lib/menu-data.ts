export interface MenuItem {
  id: string
  name: string
  icon: string
  children?: MenuItem[]
}

export const menuData: MenuItem[] = [
  {
    id: "countries",
    name: "Countries",
    icon: "https://backend.com.de/media/category1/icons/earth.webp",
    children: [
      {
        id: "usa",
        name: "United States",
        icon: "https://backend.com.de/media/category2/icons/united-states_yMmgrFI.png",
        children: [
          {
            id: "usa-drivers-license",
            name: "Driver's License",
            icon: "https://backend.com.de/media/category3/icons/license.png",
          },
          {
            id: "usa-passport",
            name: "Passport",
            icon: "https://backend.com.de/media/category3/icons/passport.png",
          },
          {
            id: "usa-id-card",
            name: "ID card",
            icon: "https://backend.com.de/media/category3/icons/id-card.png",
          },
          {
            id: "usa-ssn",
            name: "Social Security Card",
            icon: "https://backend.com.de/media/category3/icons/ssn.png",
          },
        ],
      },
      {
        id: "uk",
        name: "United Kingdom",
        icon: "https://backend.com.de/media/category2/icons/united-kingdom.png",
        children: [
          {
            id: "uk-drivers-license",
            name: "Driver's License",
            icon: "https://backend.com.de/media/category3/icons/license.png",
          },
          {
            id: "uk-passport",
            name: "Passport",
            icon: "https://backend.com.de/media/category3/icons/passport.png",
          },
          {
            id: "uk-id-card",
            name: "ID card",
            icon: "https://backend.com.de/media/category3/icons/id-card.png",
          },
        ],
      },
      {
        id: "china",
        name: "China",
        icon: "https://backend.com.de/media/category2/icons/china.png",
      },
      {
        id: "hong-kong",
        name: "Hong Kong",
        icon: "https://backend.com.de/media/category2/icons/hong-kong.png",
      },
      {
        id: "france",
        name: "France",
        icon: "https://backend.com.de/media/category2/icons/france.png",
        children: [
          {
            id: "france-drivers-license",
            name: "Driver's License",
            icon: "https://backend.com.de/media/category3/icons/license.png",
          },
          {
            id: "france-passport",
            name: "Passport",
            icon: "https://backend.com.de/media/category3/icons/passport.png",
          },
          {
            id: "france-id-card",
            name: "ID card",
            icon: "https://backend.com.de/media/category3/icons/id-card.png",
          },
        ],
      },
      {
        id: "canada",
        name: "Canada",
        icon: "https://backend.com.de/media/category2/icons/canada.png",
        children: [
          {
            id: "canada-drivers-license",
            name: "Driver's License",
            icon: "https://backend.com.de/media/category3/icons/license.png",
          },
          {
            id: "canada-passport",
            name: "Passport",
            icon: "https://backend.com.de/media/category3/icons/passport.png",
          },
        ],
      },
      {
        id: "armenia",
        name: "Armenia",
        icon: "https://backend.com.de/media/category2/icons/armenia.png",
      },
      {
        id: "australia",
        name: "Australia",
        icon: "https://backend.com.de/media/category2/icons/australia.png",
        children: [
          {
            id: "australia-drivers-license",
            name: "Driver's License",
            icon: "https://backend.com.de/media/category3/icons/license.png",
          },
          {
            id: "australia-passport",
            name: "Passport",
            icon: "https://backend.com.de/media/category3/icons/passport.png",
          },
        ],
      },
      {
        id: "austria",
        name: "Austria",
        icon: "https://backend.com.de/media/category2/icons/austria.png",
      },
      {
        id: "bangladesh",
        name: "Bangladesh",
        icon: "https://backend.com.de/media/category2/icons/bangladesh.png",
      },
      {
        id: "belarus",
        name: "Belarus",
        icon: "https://backend.com.de/media/category2/icons/belarus.png",
      },
      {
        id: "brazil",
        name: "Brazil",
        icon: "https://backend.com.de/media/category2/icons/brazil.png",
      },
      {
        id: "bulgaria",
        name: "Bulgaria",
        icon: "https://backend.com.de/media/category2/icons/bulgaria.png",
      },
      {
        id: "belgium",
        name: "Belgium",
        icon: "https://backend.com.de/media/category2/icons/belgium.png",
      },
      {
        id: "cameroon",
        name: "Cameroon",
        icon: "https://backend.com.de/media/category2/icons/cameroon.png",
      },
      {
        id: "chile",
        name: "Chile",
        icon: "https://backend.com.de/media/category2/icons/chile.png",
      },
      {
        id: "croatia",
        name: "Croatia",
        icon: "https://backend.com.de/media/category2/icons/croatia.png",
      },
      {
        id: "czech",
        name: "Czech",
        icon: "https://backend.com.de/media/category2/icons/czech.png",
      },
      {
        id: "cyprus",
        name: "Cyprus",
        icon: "https://backend.com.de/media/category2/icons/cyprus.png",
      },
      {
        id: "denmark",
        name: "Denmark",
        icon: "https://backend.com.de/media/category2/icons/denmark.png",
      },
      {
        id: "dominican",
        name: "Dominican",
        icon: "https://backend.com.de/media/category2/icons/dominican.png",
      },
      {
        id: "egypt",
        name: "Egypt",
        icon: "https://backend.com.de/media/category2/icons/egypt.png",
      },
      {
        id: "estonia",
        name: "Estonia",
        icon: "https://backend.com.de/media/category2/icons/estonia.png",
      },
      {
        id: "finland",
        name: "Finland",
        icon: "https://backend.com.de/media/category2/icons/finland.png",
      },
      {
        id: "georgia",
        name: "Georgia",
        icon: "https://backend.com.de/media/category2/icons/georgia.png",
      },
      {
        id: "germany",
        name: "Germany",
        icon: "https://backend.com.de/media/category2/icons/germany.png",
        children: [
          {
            id: "germany-drivers-license",
            name: "Driver's License",
            icon: "https://backend.com.de/media/category3/icons/license.png",
          },
          {
            id: "germany-passport",
            name: "Passport",
            icon: "https://backend.com.de/media/category3/icons/passport.png",
          },
          {
            id: "germany-id-card",
            name: "ID card",
            icon: "https://backend.com.de/media/category3/icons/id-card.png",
          },
        ],
      },
      {
        id: "greece",
        name: "Greece",
        icon: "https://backend.com.de/media/category2/icons/greece.png",
      },
      {
        id: "hungary",
        name: "Hungary",
        icon: "https://backend.com.de/media/category2/icons/hungary.png",
      },
      {
        id: "india",
        name: "India",
        icon: "https://backend.com.de/media/category2/icons/india.png",
      },
      {
        id: "indonesia",
        name: "Indonesia",
        icon: "https://backend.com.de/media/category2/icons/indonesia.png",
      },
      {
        id: "ireland",
        name: "Ireland",
        icon: "https://backend.com.de/media/category2/icons/ireland.png",
      },
      {
        id: "israel",
        name: "Israel",
        icon: "https://backend.com.de/media/category2/icons/israel.png",
      },
      {
        id: "italy",
        name: "Italy",
        icon: "https://backend.com.de/media/category2/icons/italy.png",
      },
      {
        id: "ivory-coast",
        name: "Ivory Coast",
        icon: "https://backend.com.de/media/category2/icons/ivory-coast.png",
      },
      {
        id: "japan",
        name: "Japan",
        icon: "https://backend.com.de/media/category2/icons/japan.png",
      },
      {
        id: "kazakhstan",
        name: "Kazakhstan",
        icon: "https://backend.com.de/media/category2/icons/kazakhstan.png",
      },
      {
        id: "kenya",
        name: "Kenya",
        icon: "https://backend.com.de/media/category2/icons/kenya.png",
      },
      {
        id: "kyrgyzstan",
        name: "Kyrgyzstan",
        icon: "https://backend.com.de/media/category2/icons/kyrgyzstan.png",
      },
      {
        id: "latvia",
        name: "Latvia",
        icon: "https://backend.com.de/media/category2/icons/latvia.png",
      },
      {
        id: "lithuania",
        name: "Lithuania",
        icon: "https://backend.com.de/media/category2/icons/lithuania.png",
      },
      {
        id: "malaysia",
        name: "Malaysia",
        icon: "https://backend.com.de/media/category2/icons/malaysia.png",
      },
      {
        id: "malta",
        name: "Malta",
        icon: "https://backend.com.de/media/category2/icons/malta.png",
      },
      {
        id: "mexico",
        name: "Mexico",
        icon: "https://backend.com.de/media/category2/icons/mexico.png",
      },
      {
        id: "netherlands",
        name: "Netherlands",
        icon: "https://backend.com.de/media/category2/icons/netherlands.png",
      },
      {
        id: "new-zealand",
        name: "New Zealand",
        icon: "https://backend.com.de/media/category2/icons/new-zealand.png",
      },
      {
        id: "nigeria",
        name: "Nigeria",
        icon: "https://backend.com.de/media/category2/icons/nigeria.png",
      },
      {
        id: "norway",
        name: "Norway",
        icon: "https://backend.com.de/media/category2/icons/norway.png",
      },
      {
        id: "north-macedonia",
        name: "North Macedonia",
        icon: "https://backend.com.de/media/category2/icons/north-macedonia.png",
      },
      {
        id: "peru",
        name: "Peru",
        icon: "https://backend.com.de/media/category2/icons/peru.png",
      },
      {
        id: "portugal",
        name: "Portugal",
        icon: "https://backend.com.de/media/category2/icons/portugal.png",
      },
      {
        id: "poland",
        name: "Poland",
        icon: "https://backend.com.de/media/category2/icons/poland.png",
      },
      {
        id: "romania",
        name: "Romania",
        icon: "https://backend.com.de/media/category2/icons/romania.png",
      },
      {
        id: "serbia",
        name: "Serbia",
        icon: "https://backend.com.de/media/category2/icons/serbia.png",
      },
      {
        id: "singapore",
        name: "Singapore",
        icon: "https://backend.com.de/media/category2/icons/singapore.png",
      },
      {
        id: "slovakia",
        name: "Slovakia",
        icon: "https://backend.com.de/media/category2/icons/slovakia.png",
      },
      {
        id: "slovenia",
        name: "Slovenia",
        icon: "https://backend.com.de/media/category2/icons/slovenia.png",
      },
      {
        id: "south-africa",
        name: "South Africa",
        icon: "https://backend.com.de/media/category2/icons/south-africa.png",
      },
      {
        id: "south-korea",
        name: "South Korea",
        icon: "https://backend.com.de/media/category2/icons/south-korea.png",
      },
      {
        id: "spain",
        name: "Spain",
        icon: "https://backend.com.de/media/category2/icons/spain.png",
      },
      {
        id: "sweden",
        name: "Sweden",
        icon: "https://backend.com.de/media/category2/icons/sweden.png",
      },
      {
        id: "switzerland",
        name: "Switzerland",
        icon: "https://backend.com.de/media/category2/icons/switzerland.png",
      },
      {
        id: "taiwan",
        name: "Taiwan",
        icon: "https://backend.com.de/media/category2/icons/taiwan.png",
      },
      {
        id: "thailand",
        name: "Thailand",
        icon: "https://backend.com.de/media/category2/icons/thailand.png",
      },
      {
        id: "uae",
        name: "UAE",
        icon: "https://backend.com.de/media/category2/icons/uae.png",
      },
      {
        id: "ukraine",
        name: "Ukraine",
        icon: "https://backend.com.de/media/category2/icons/ukraine.png",
      },
      {
        id: "turkey",
        name: "Turkey",
        icon: "https://backend.com.de/media/category2/icons/turkey.png",
      },
      {
        id: "venezuela",
        name: "Venezuela",
        icon: "https://backend.com.de/media/category2/icons/venezuela.png",
      },
      {
        id: "vietnam",
        name: "Vietnam",
        icon: "https://backend.com.de/media/category2/icons/vietnam.png",
      },
      {
        id: "luxembourg",
        name: "Luxembourg",
        icon: "https://backend.com.de/media/category2/icons/luxembourg.png",
      },
    ],
  },
  {
    id: "documents",
    name: "Documents",
    icon: "https://backend.com.de/media/category1/icons/documents.webp",
    children: [
      {
        id: "utility-bills",
        name: "Utility Bills",
        icon: "https://backend.com.de/media/category2/icons/bills.png",
      },
      {
        id: "bank-statements",
        name: "Bank Statements",
        icon: "https://backend.com.de/media/category2/icons/bank.png",
      },
      {
        id: "pay-stubs",
        name: "Pay Stubs",
        icon: "https://backend.com.de/media/category2/icons/paystub.png",
      },
    ],
  },
  {
    id: "facebook",
    name: "For Facebook",
    icon: "https://backend.com.de/media/category1/icons/facebook.webp",
    children: [
      {
        id: "facebook-id",
        name: "Facebook ID Verification",
        icon: "https://backend.com.de/media/category2/icons/facebook-id.png",
      },
    ],
  },
  {
    id: "tools",
    name: "Tools",
    icon: "https://backend.com.de/media/category1/icons/tools.webp",
    children: [
      {
        id: "signature-generator",
        name: "Signature Generator",
        icon: "https://backend.com.de/media/category2/icons/signature.png",
      },
      {
        id: "exif-cleaner",
        name: "EXIF Cleaner",
        icon: "https://backend.com.de/media/category2/icons/exif.png",
      },
    ],
  },
  {
    id: "discounts",
    name: "Discounts",
    icon: "https://backend.com.de/media/category1/icons/discount.webp",
    children: [
      {
        id: "bulk-orders",
        name: "Bulk Orders",
        icon: "https://backend.com.de/media/category2/icons/bulk.png",
      },
      {
        id: "referral-program",
        name: "Referral Program",
        icon: "https://backend.com.de/media/category2/icons/referral.png",
      },
    ],
  },
]
