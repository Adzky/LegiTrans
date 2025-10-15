export type TranslationOrder = {
  id: string;
  documentName: string;
  sourceLang: string;
  targetLang: string;
  status: 'Pending' | 'In Progress' | 'Completed' | 'Rejected';
  date: string;
  translator?: string;
  price?: number;
};

export const mockOrders: TranslationOrder[] = [
  {
    id: 'TRN-001',
    documentName: 'Birth_Certificate.pdf',
    sourceLang: 'Spanish',
    targetLang: 'English',
    status: 'Completed',
    date: '2023-10-26',
    translator: 'Alice Johnson',
    price: 45.0,
  },
  {
    id: 'TRN-002',
    documentName: 'Marriage_License.jpg',
    sourceLang: 'French',
    targetLang: 'English',
    status: 'In Progress',
    date: '2023-11-05',
    translator: 'Bob Williams',
    price: 60.0,
  },
  {
    id: 'TRN-003',
    documentName: 'Academic_Transcript.docx',
    sourceLang: 'German',
    targetLang: 'English',
    status: 'Pending',
    date: '2023-11-10',
  },
  {
    id: 'TRN-004',
    documentName: 'Legal_Contract.pdf',
    sourceLang: 'English',
    targetLang: 'Japanese',
    status: 'In Progress',
    date: '2023-11-12',
    translator: 'Charlie Brown',
    price: 250.0,
  },
  {
    id: 'TRN-005',
    documentName: 'Manual_Tecnico.pdf',
    sourceLang: 'Spanish',
    targetLang: 'English',
    status: 'Pending',
    date: '2023-11-15',
  },
];

export type Translator = {
  id: string;
  name: string;
  avatar: string;
  languages: string[];
  specialties: string[];
  status: 'Verified' | 'Pending' | 'Rejected';
  avgRating: number;
  completedJobs: number;
};

export const mockTranslators: Translator[] = [
  {
    id: 'USR-T01',
    name: 'Alice Johnson',
    avatar: 'avatar-1',
    languages: ['Spanish to English', 'English to Spanish'],
    specialties: ['Legal', 'Medical'],
    status: 'Verified',
    avgRating: 4.9,
    completedJobs: 124,
  },
  {
    id: 'USR-T02',
    name: 'Bob Williams',
    avatar: 'avatar-2',
    languages: ['French to English', 'Italian to English'],
    specialties: ['Technical', 'Financial'],
    status: 'Verified',
    avgRating: 4.8,
    completedJobs: 88,
  },
  {
    id: 'USR-T03',
    name: 'Charlie Brown',
    avatar: 'avatar-3',
    languages: ['English to Japanese', 'Japanese to English'],
    specialties: ['Business', 'Marketing'],
    status: 'Verified',
    avgRating: 4.7,
    completedJobs: 56,
  },
  {
    id: 'USR-T04',
    name: 'Diana Prince',
    avatar: 'avatar-1',
    languages: ['German to English'],
    specialties: ['Literary', 'Academic'],
    status: 'Pending',
    avgRating: 0,
    completedJobs: 0,
  },
    {
    id: 'USR-T05',
    name: 'Ethan Hunt',
    avatar: 'avatar-2',
    languages: ['Spanish to English', 'French to English'],
    specialties: ['Government', 'Military'],
    status: 'Verified',
    avgRating: 4.95,
    completedJobs: 210,
  },
    {
    id: 'USR-T06',
    name: 'Fiona Glenanne',
    avatar: 'avatar-3',
    languages: ['Russian to English'],
    specialties: ['Technical', 'Engineering'],
    status: 'Rejected',
    avgRating: 0,
    completedJobs: 0,
  },
];

export type VerificationRequest = {
  id: string;
  translatorId: string;
  translatorName: string;
  requestDetails: string;
  certificateUrl: string;
  date: string;
};

export const mockVerificationRequests: VerificationRequest[] = [
  {
    id: 'VER-001',
    translatorId: 'USR-T02',
    translatorName: 'Bob Williams',
    requestDetails: 'Add Specialty: Legal',
    certificateUrl: '#',
    date: '2023-11-15',
  },
];

export type WordCountReviewRequest = {
  id: string;
  orderId: string;
  documentName: string;
  clientName: string;
  aiWordCount: number;
  status: 'Pending' | 'Reviewed';
};

export const mockWordCountReviewRequests: WordCountReviewRequest[] = [
    {
        id: 'WCR-001',
        orderId: 'TRN-005',
        documentName: 'Manual_Tecnico.pdf',
        clientName: 'Client #1025',
        aiWordCount: 2500,
        status: 'Pending',
    },
];

export const mockSourceText = `CONTRATO DE ARRENDAMIENTO

En la ciudad de Madrid, a 15 de enero de 2024.

REUNIDOS

DE UNA PARTE, como arrendador, D. Juan Pérez García, mayor de edad, con domicilio en Calle Mayor, 1, 28013 Madrid, y con N.I.F. 12345678-A.

DE OTRA PARTE, como arrendatario, Dña. María López Fernández, mayor de edad, con domicilio en Calle Sol, 2, 28013 Madrid, y con N.I.F. 87654321-B.

Ambas partes se reconocen mutuamente la capacidad legal necesaria para celebrar el presente CONTRATO DE ARRENDAMIENTO de vivienda, y a tal efecto,

EXPONEN

I.- Que D. Juan Pérez García es propietario en pleno dominio de la vivienda sita en Calle Luna, 3, 28004 Madrid.
II.- Que Dña. María López Fernández está interesada en alquilar la mencionada vivienda, por lo que ambas partes acuerdan celebrar el presente contrato que se regirá por las siguientes:

CLÁUSULAS
...`;

export const mockTargetText = `LEASE AGREEMENT

In the city of Madrid, on January 15, 2024.

BETWEEN

ON THE ONE HAND, as the lessor, Mr. Juan Pérez García, of legal age, with address at Calle Mayor, 1, 28013 Madrid, and with tax identification number 12345678-A.

ON THE OTHER HAND, as the lessee, Ms. María López Fernández, of legal age, with address at Calle Sol, 2, 28013 Madrid, and with tax identification number 87654321-B.

Both parties mutually acknowledge the necessary legal capacity to enter into this residential LEASE AGREEMENT, and for this purpose,

DECLARE

I.- That Mr. Juan Pérez García is the full owner of the dwelling located at Calle Luna, 3, 28004 Madrid.
II.- That Ms. María López Fernández is interested in renting the aforementioned dwelling, for which reason both parties agree to enter into this contract, which shall be governed by the following:

CLAUSES
...`;