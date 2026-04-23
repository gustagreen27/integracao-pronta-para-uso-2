export interface MenuItem {
  id: string
  name: string
  icon: string
  children?: MenuItem[]
}

export const menuData: MenuItem[] = [
  {
    id: "countries",
    name: "Países",
    icon: "https://backend.com.de/media/category1/icons/earth.webp",
    children: [
      {
        id: "usa",
        name: "cervo",
        icon: "https://backend.com.de/media/category2/icons/united-states_yMmgrFI.png",
        children: [
          {
            id: "usa-drivers-license",
            name: "Carteira de motorista",
            icon: "https://backend.com.de/media/category3/icons/license.png",
          },
          {
            id: "usa-passport",
            name: "Passaporte",
            icon: "https://backend.com.de/media/category3/icons/passport.png",
          },
          {
            id: "usa-id-card",
            name: "Cartão de identificação",
            icon: "https://backend.com.de/media/category3/icons/id-card.png",
          },
          {
            id: "usa-ssn",
            name: "Cartão de Segurança Social",
            icon: "https://backend.com.de/media/category3/icons/ssn.png",
          },
        ],
      },
      {
        id: "uk",
        name: "Reino Unido",
        icon: "https://backend.com.de/media/category2/icons/united-kingdom.png",
        children: [
          {
            id: "uk-drivers-license",
            name: "Carteira de motorista",
            icon: "https://backend.com.de/media/category3/icons/license.png",
          },
          {
            id: "uk-passport",
            name: "Passaporte",
            icon: "https://backend.com.de/media/category3/icons/passport.png",
          },
          {
            id: "uk-id-card",
            name: "Cartão de identificação",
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
        name: "França",
        icon: "https://backend.com.de/media/category2/icons/france.png",
        children: [
          {
            id: "france-drivers-license",
            name: "Carteira de motorista",
            icon: "https://backend.com.de/media/category3/icons/license.png",
          },
          {
            id: "france-passport",
            name: "Passaporte",
            icon: "https://backend.com.de/media/category3/icons/passport.png",
          },
          {
            id: "france-id-card",
            name: "Cartão de identificação",
            icon: "https://backend.com.de/media/category3/icons/id-card.png",
          },
        ],
      },
      {
        id: "canada",
        name: "Canadá",
        icon: "https://backend.com.de/media/category2/icons/canada.png",
        children: [
          {
            id: "canada-drivers-license",
            name: "Carteira de motorista",
            icon: "https://backend.com.de/media/category3/icons/license.png",
          },
          {
            id: "canada-passport",
            name: "Passaporte",
            icon: "https://backend.com.de/media/category3/icons/passport.png",
          },
        ],
      },
      {
        id: "armenia",
        name: "Armênia",
        icon: "https://backend.com.de/media/category2/icons/armenia.png",
      },
      {
        id: "australia",
        name: "Austrália",
        icon: "https://backend.com.de/media/category2/icons/australia.png",
        children: [
          {
            id: "australia-drivers-license",
            name: "Carteira de motorista",
            icon: "https://backend.com.de/media/category3/icons/license.png",
          },
          {
            id: "australia-passport",
            name: "Passaporte",
            icon: "https://backend.com.de/media/category3/icons/passport.png",
          },
        ],
      },
      {
        id: "austria",
        name: "Áustria",
        icon: "https://backend.com.de/media/category2/icons/austria.png",
      },
      {
        id: "bangladesh",
        name: "Bangladesh",
        icon: "https://backend.com.de/media/category2/icons/bangladesh.png",
      },
      {
        id: "belarus",
        name: "Bielorrússia",
        icon: "https://backend.com.de/media/category2/icons/belarus.png",
      },
      {
        id: "brazil",
        name: "Brasil",
        icon: "https://backend.com.de/media/category2/icons/brazil.png",
      },
      {
        id: "bulgaria",
        name: "Bulgária",
        icon: "https://backend.com.de/media/category2/icons/bulgaria.png",
      },
      {
        id: "belgium",
        name: "Bélgica",
        icon: "https://backend.com.de/media/category2/icons/belgium.png",
      },
      {
        id: "cameroon",
        name: "Camarões",
        icon: "https://backend.com.de/media/category2/icons/cameroon.png",
      },
      {
        id: "chile",
        name: "Chile",
        icon: "https://backend.com.de/media/category2/icons/chile.png",
      },
      {
        id: "croatia",
        name: "Croácia",
        icon: "https://backend.com.de/media/category2/icons/croatia.png",
      },
      {
        id: "czech",
        name: "tcheco",
        icon: "https://backend.com.de/media/category2/icons/czech.png",
      },
      {
        id: "cyprus",
        name: "Chipre",
        icon: "https://backend.com.de/media/category2/icons/cyprus.png",
      },
      {
        id: "denmark",
        name: "Dinamarca",
        icon: "https://backend.com.de/media/category2/icons/denmark.png",
      },
      {
        id: "dominican",
        name: "dominicano",
        icon: "https://backend.com.de/media/category2/icons/dominican.png",
      },
      {
        id: "egypt",
        name: "Egito",
        icon: "https://backend.com.de/media/category2/icons/egypt.png",
      },
      {
        id: "estonia",
        name: "Estônia",
        icon: "https://backend.com.de/media/category2/icons/estonia.png",
      },
      {
        id: "finland",
        name: "Finlândia",
        icon: "https://backend.com.de/media/category2/icons/finland.png",
      },
      {
        id: "georgia",
        name: "Geórgia",
        icon: "https://backend.com.de/media/category2/icons/georgia.png",
      },
      {
        id: "germany",
        name: "Alemanha",
        icon: "https://backend.com.de/media/category2/icons/germany.png",
        children: [
          {
            id: "germany-drivers-license",
            name: "Carteira de motorista",
            icon: "https://backend.com.de/media/category3/icons/license.png",
          },
          {
            id: "germany-passport",
            name: "Passaporte",
            icon: "https://backend.com.de/media/category3/icons/passport.png",
          },
          {
            id: "germany-id-card",
            name: "Cartão de identificação",
            icon: "https://backend.com.de/media/category3/icons/id-card.png",
          },
        ],
      },
      {
        id: "greece",
        name: "Grécia",
        icon: "https://backend.com.de/media/category2/icons/greece.png",
      },
      {
        id: "hungary",
        name: "Hungria",
        icon: "https://backend.com.de/media/category2/icons/hungary.png",
      },
      {
        id: "india",
        name: "Índia",
        icon: "https://backend.com.de/media/category2/icons/india.png",
      },
      {
        id: "indonesia",
        name: "Indonésia",
        icon: "https://backend.com.de/media/category2/icons/indonesia.png",
      },
      {
        id: "ireland",
        name: "Irlanda",
        icon: "https://backend.com.de/media/category2/icons/ireland.png",
      },
      {
        id: "israel",
        name: "Israel",
        icon: "https://backend.com.de/media/category2/icons/israel.png",
      },
      {
        id: "italy",
        name: "Itália",
        icon: "https://backend.com.de/media/category2/icons/italy.png",
      },
      {
        id: "ivory-coast",
        name: "Costa do Marfim",
        icon: "https://backend.com.de/media/category2/icons/ivory-coast.png",
      },
      {
        id: "japan",
        name: "Japão",
        icon: "https://backend.com.de/media/category2/icons/japan.png",
      },
      {
        id: "kazakhstan",
        name: "Cazaquistão",
        icon: "https://backend.com.de/media/category2/icons/kazakhstan.png",
      },
      {
        id: "kenya",
        name: "Quênia",
        icon: "https://backend.com.de/media/category2/icons/kenya.png",
      },
      {
        id: "kyrgyzstan",
        name: "Quirguistão",
        icon: "https://backend.com.de/media/category2/icons/kyrgyzstan.png",
      },
      {
        id: "latvia",
        name: "Letônia",
        icon: "https://backend.com.de/media/category2/icons/latvia.png",
      },
      {
        id: "lithuania",
        name: "Lituânia",
        icon: "https://backend.com.de/media/category2/icons/lithuania.png",
      },
      {
        id: "malaysia",
        name: "Malásia",
        icon: "https://backend.com.de/media/category2/icons/malaysia.png",
      },
      {
        id: "malta",
        name: "Malta",
        icon: "https://backend.com.de/media/category2/icons/malta.png",
      },
      {
        id: "mexico",
        name: "México",
        icon: "https://backend.com.de/media/category2/icons/mexico.png",
      },
      {
        id: "netherlands",
        name: "Holanda",
        icon: "https://backend.com.de/media/category2/icons/netherlands.png",
      },
      {
        id: "new-zealand",
        name: "Nova Zelândia",
        icon: "https://backend.com.de/media/category2/icons/new-zealand.png",
      },
      {
        id: "nigeria",
        name: "Nigéria",
        icon: "https://backend.com.de/media/category2/icons/nigeria.png",
      },
      {
        id: "norway",
        name: "Noruega",
        icon: "https://backend.com.de/media/category2/icons/norway.png",
      },
      {
        id: "north-macedonia",
        name: "Macedônia do Norte",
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
        name: "Polônia",
        icon: "https://backend.com.de/media/category2/icons/poland.png",
      },
      {
        id: "romania",
        name: "Romênia",
        icon: "https://backend.com.de/media/category2/icons/romania.png",
      },
      {
        id: "serbia",
        name: "Sérvia",
        icon: "https://backend.com.de/media/category2/icons/serbia.png",
      },
      {
        id: "singapore",
        name: "Cingapura",
        icon: "https://backend.com.de/media/category2/icons/singapore.png",
      },
      {
        id: "slovakia",
        name: "Eslováquia",
        icon: "https://backend.com.de/media/category2/icons/slovakia.png",
      },
      {
        id: "slovenia",
        name: "Eslovênia",
        icon: "https://backend.com.de/media/category2/icons/slovenia.png",
      },
      {
        id: "south-africa",
        name: "África do Sul",
        icon: "https://backend.com.de/media/category2/icons/south-africa.png",
      },
      {
        id: "south-korea",
        name: "Coreia do Sul",
        icon: "https://backend.com.de/media/category2/icons/south-korea.png",
      },
      {
        id: "spain",
        name: "Espanha",
        icon: "https://backend.com.de/media/category2/icons/spain.png",
      },
      {
        id: "sweden",
        name: "Suécia",
        icon: "https://backend.com.de/media/category2/icons/sweden.png",
      },
      {
        id: "switzerland",
        name: "Suíça",
        icon: "https://backend.com.de/media/category2/icons/switzerland.png",
      },
      {
        id: "taiwan",
        name: "Taiwan",
        icon: "https://backend.com.de/media/category2/icons/taiwan.png",
      },
      {
        id: "thailand",
        name: "Tailândia",
        icon: "https://backend.com.de/media/category2/icons/thailand.png",
      },
      {
        id: "uae",
        name: "Emirados Árabes Unidos",
        icon: "https://backend.com.de/media/category2/icons/uae.png",
      },
      {
        id: "ukraine",
        name: "Ucrânia",
        icon: "https://backend.com.de/media/category2/icons/ukraine.png",
      },
      {
        id: "turkey",
        name: "Turquia",
        icon: "https://backend.com.de/media/category2/icons/turkey.png",
      },
      {
        id: "venezuela",
        name: "Venezuela",
        icon: "https://backend.com.de/media/category2/icons/venezuela.png",
      },
      {
        id: "vietnam",
        name: "Vietnã",
        icon: "https://backend.com.de/media/category2/icons/vietnam.png",
      },
      {
        id: "luxembourg",
        name: "Luxemburgo",
        icon: "https://backend.com.de/media/category2/icons/luxembourg.png",
      },
    ],
  },
  {
    id: "documents",
    name: "Documentos",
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
    name: "Para Facebook",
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
    name: "Ferramentas",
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
    name: "descontos",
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
