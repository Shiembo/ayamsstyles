import type { Store } from "./types";

const empty = { en: "", fr: "" };

export const seed: Store = {
  settings: {
    enquiryEmail: "hello@ayamsstyles.com",
    instagramUrl: "https://www.instagram.com/ayamsstyles/",
    tiktokUrl: "",
    showCollaborators: false,
    showWhatsapp: false,
    whatsappNumber: "",
  },
  story: {
    tagline: {
      en: "Bridal wardrobe styling",
      fr: "Stylisme de garde-robe nuptiale",
    },
    locations: {
      en: "USA, Cameroon, Lagos, and worldwide",
      fr: "États-Unis, Cameroun, Lagos, et dans le monde",
    },
    manifesto: {
      en: "Ceremony gowns, traditional dress, and the clothes for the rest of the wedding.",
      fr: "Robes de cérémonie, tenue traditionnelle, et les vêtements pour le reste du mariage.",
    },
    about: {
      en: "AYAMSSTYLES styles bridal wardrobes in the USA, Cameroon, Lagos, and worldwide. The work covers the ceremony, traditional dress, civil weddings, the reception, and the couple. Makers are named beside each look.",
      fr: "AYAMSSTYLES habille des mariées aux États-Unis, au Cameroun, à Lagos, et ailleurs. Le travail couvre la cérémonie, la tenue traditionnelle, le mariage civil, la réception, et le couple. Les ateliers sont nommés à côté de chaque look.",
    },
    policiesDraft: true,
  },
  illustrations: {
    published: true,
    eyebrow: {
      en: "From the page to the day",
      fr: "De la page au jour",
    },
    body: {
      en: "AYAMSSTYLES designs and styles every outfit shown here. The drawing starts with her. She then licences that design to a designer or a house, and they make the garment from her illustration.",
      fr: "AYAMSSTYLES dessine et style chacune des tenues montrées ici. Le dessin commence avec elle. Elle accorde ensuite une licence sur ce dessin à un créateur ou à une maison, qui réalise le vêtement à partir de son illustration.",
    },
    images: [],
  },
  couples: [],
  looks: [],
  services: [
    {
      id: "svc-bridal",
      sort: 0,
      published: true,
      showPrice: false,
      title: {
        en: "Bridal wardrobe",
        fr: "Garde-robe de la mariée",
      },
      body: {
        en: "The ceremony gown, plus shoes, veil, jewels, and the clothes around the vows.",
        fr: "La robe de cérémonie, avec chaussures, voile, bijoux, et les vêtements autour des vœux.",
      },
      price: empty,
    },
    {
      id: "svc-traditional",
      sort: 1,
      published: true,
      showPrice: false,
      title: {
        en: "Traditional and cultural styling",
        fr: "Stylisme traditionnel et culturel",
      },
      body: {
        en: "Toghu and other traditional dress.",
        fr: "Le toghu et les autres tenues traditionnelles.",
      },
      price: empty,
    },
    {
      id: "svc-couple",
      sort: 2,
      published: true,
      showPrice: false,
      title: {
        en: "Couple styling and creative direction",
        fr: "Stylisme de couple et direction créative",
      },
      body: {
        en: "Styling for both people, from the first sketch to the wedding day.",
        fr: "Le stylisme des deux personnes, du premier croquis au jour du mariage.",
      },
      price: empty,
    },
    {
      id: "svc-weekend",
      sort: 3,
      published: true,
      showPrice: false,
      title: {
        en: "The wedding weekend",
        fr: "Le week-end de mariage",
      },
      body: {
        en: "Welcome, ceremony, reception, and farewell.",
        fr: "L'accueil, la cérémonie, la réception et l'au revoir.",
      },
      price: empty,
    },
    {
      id: "svc-destination",
      sort: 4,
      published: true,
      showPrice: false,
      title: {
        en: "Destination styling",
        fr: "Stylisme de destination",
      },
      body: {
        en: "For weddings away from home, including travel between the USA, Cameroon, Lagos, and other cities.",
        fr: "Pour les mariages loin de chez soi, y compris les déplacements entre les États-Unis, le Cameroun, Lagos et d'autres villes.",
      },
      price: empty,
    },
  ],
  process: [
    {
      id: "step-conversation",
      sort: 0,
      title: { en: "A private conversation", fr: "Une conversation privée" },
      body: {
        en: "A note or a call, before anything is chosen.",
        fr: "Un message ou un appel, avant de choisir quoi que ce soit.",
      },
    },
    {
      id: "step-vision",
      sort: 1,
      title: { en: "The vision", fr: "La vision" },
      body: {
        en: "A mood, a palette, and the events of the wedding.",
        fr: "Une atmosphère, une palette, et les moments du mariage.",
      },
    },
    {
      id: "step-sketch",
      sort: 2,
      title: {
        en: "Sketch and designer direction",
        fr: "Le croquis et la direction des maisons",
      },
      body: {
        en: "Drawings, a short list of houses, and the makers.",
        fr: "Des dessins, une courte liste de maisons, et les ateliers.",
      },
    },
    {
      id: "step-fittings",
      sort: 3,
      title: { en: "Fittings and finishing", fr: "Les essayages et les finitions" },
      body: {
        en: "Measurements, fittings, hair, makeup, jewels, and shoes.",
        fr: "Les mesures, les essayages, les cheveux, le maquillage, les bijoux et les chaussures.",
      },
    },
    {
      id: "step-day",
      sort: 4,
      title: { en: "The wedding day", fr: "Le jour du mariage" },
      body: {
        en: "AYAMSSTYLES stays with the wardrobe from the first look to the last.",
        fr: "AYAMSSTYLES reste avec la garde-robe, du premier look au dernier.",
      },
    },
  ],
  questions: [
    {
      id: "q-when",
      sort: 0,
      published: true,
      question: {
        en: "How early should we write?",
        fr: "Combien de temps à l'avance faut-il écrire ?",
      },
      answer: {
        en: "Most brides begin nine to twelve months before the wedding. If the date is closer, write anyway. Some houses need time, and some do not.",
        fr: "La plupart des mariées commencent neuf à douze mois avant le mariage. Si la date est plus proche, écrivez quand même. Certaines maisons ont besoin de temps, d'autres non.",
      },
    },
    {
      id: "q-where",
      sort: 1,
      published: true,
      question: {
        en: "Where do you work?",
        fr: "Où travaillez-vous ?",
      },
      answer: {
        en: "The USA, Cameroon, Lagos, and worldwide. Travel is arranged for the wedding and quoted on its own.",
        fr: "Aux États-Unis, au Cameroun, à Lagos, et dans le monde. Le déplacement est organisé pour le mariage et chiffré à part.",
      },
    },
    {
      id: "q-fee",
      sort: 2,
      published: true,
      question: {
        en: "What does the fee cover?",
        fr: "Que couvrent les honoraires ?",
      },
      answer: {
        en: "The styling and the creative direction. Designers, ateliers, and other artists bill their own work separately.",
        fr: "Le stylisme et la direction créative. Les créateurs, les ateliers et les autres artistes facturent leur propre travail à part.",
      },
    },
    {
      id: "q-price",
      sort: 3,
      published: true,
      question: {
        en: "Do you show prices on the site?",
        fr: "Les prix apparaissent-ils sur le site ?",
      },
      answer: {
        en: "Fees are shared in private after the first conversation, unless a figure is placed on a service here.",
        fr: "Les honoraires sont partagés en privé après la première conversation, sauf si un montant est indiqué sur un service ici.",
      },
    },
    {
      id: "q-meet",
      sort: 4,
      published: true,
      question: {
        en: "Can we meet before we book?",
        fr: "Peut-on se parler avant de réserver ?",
      },
      answer: {
        en: "Yes. The enquire form begins that conversation.",
        fr: "Oui. Le formulaire de demande ouvre cette conversation.",
      },
    },
    {
      id: "q-photos",
      sort: 5,
      published: true,
      question: {
        en: "Will our looks appear on the site?",
        fr: "Nos looks apparaîtront-ils sur le site ?",
      },
      answer: {
        en: "Only with your permission. A private wedding can stay private.",
        fr: "Seulement avec votre accord. Un mariage privé peut rester privé.",
      },
    },
  ],
  quotes: [],
  collaborators: [],
  policies: [
    {
      id: "pol-booking",
      sort: 0,
      title: { en: "Booking", fr: "Réservation" },
      body: {
        en: "A booking begins when both sides agree in writing and any deposit named in that agreement is paid. Until then, a date is not held.",
        fr: "Une réservation commence quand les deux parties s'accordent par écrit et que l'acompte nommé dans cet accord est payé. Jusque-là, une date n'est pas retenue.",
      },
    },
    {
      id: "pol-payment",
      sort: 1,
      title: { en: "Deposits and payment", fr: "Acomptes et paiement" },
      body: {
        en: "The deposit and the remaining balance are set out in the agreement. Designer invoices are separate and are paid to those houses directly.",
        fr: "L'acompte et le solde sont indiqués dans l'accord. Les factures des créateurs sont séparées et se règlent directement auprès de ces maisons.",
      },
    },
    {
      id: "pol-cancel",
      sort: 2,
      title: { en: "Changes and cancellation", fr: "Changements et annulation" },
      body: {
        en: "If you need to change the date, write as soon as you can. A cancellation keeps the deposit, because the time has been held. If AYAMSSTYLES must cancel, the deposit is returned.",
        fr: "Si vous devez changer la date, écrivez dès que possible. Une annulation conserve l'acompte, car le temps a été réservé. Si AYAMSSTYLES doit annuler, l'acompte est rendu.",
      },
    },
    {
      id: "pol-travel",
      sort: 3,
      title: { en: "Travel", fr: "Déplacements" },
      body: {
        en: "Travel, rooms, and transport for work outside the stylist's city are quoted at cost and agreed before the trip.",
        fr: "Le voyage, l'hébergement et le transport pour un travail hors de la ville de la styliste sont chiffrés au coût réel et acceptés avant le départ.",
      },
    },
    {
      id: "pol-included",
      sort: 4,
      title: { en: "What is included", fr: "Ce qui est compris" },
      body: {
        en: "The fee covers styling and creative direction. Gowns, traditional dress, suits, jewels, shoes, hair, and makeup are chosen with you and billed by the people who make them.",
        fr: "Les honoraires couvrent le stylisme et la direction créative. Robes, tenue traditionnelle, costumes, bijoux, chaussures, cheveux et maquillage sont choisis avec vous et facturés par les personnes qui les réalisent.",
      },
    },
    {
      id: "pol-privacy",
      sort: 5,
      title: { en: "Privacy", fr: "Confidentialité" },
      body: {
        en: "Your names, dates, and messages are used to answer the enquiry and to carry out the work. They are not sold.",
        fr: "Vos noms, vos dates et vos messages servent à répondre à la demande et à mener le travail. Ils ne sont pas vendus.",
      },
    },
    {
      id: "pol-photos",
      sort: 6,
      title: { en: "Photographs", fr: "Photographies" },
      body: {
        en: "Looks are shown on this site and on social accounts only when you have agreed. You may ask for a look to stay unpublished.",
        fr: "Les looks sont montrés sur ce site et sur les comptes sociaux seulement quand vous avez accepté. Vous pouvez demander qu'un look reste non publié.",
      },
    },
  ],
  enquiries: [],
};
