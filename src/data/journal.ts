import type { JournalEntry } from '../types';

export const INITIAL_JOURNAL_ENTRIES: JournalEntry[] = [
  {
    id: 'journal-01',
    slug: 'why-a-personal-library-is-meant-to-be-shared',
    title: 'Why a Personal Library Is Meant to Be Shared',
    type: 'Personal Note',
    excerpt:
      'Books gather dust when they sit unopened on a shelf, yet they gather life when they pass from one careful reader’s hands to another.',
    content: [
      'A personal library begins quietly—a single paperback tucked into a bag, a classic gifted on an ordinary afternoon, a reference volume kept within reach on a study desk. Over the years, those individual choices become a map of curiosity.',
      'Opening this collection to fellow readers is rooted in a simple conviction: stories multiply when they are lent with care. Every copy in this catalogue carries the quiet companionship of physical pages—no notifications, no glare, just the steady cadence of chapters.',
      'Whether you are borrowing a brisk weekend thriller, a lyrical fantasy duology, or a classical work of reflection, I hope each book arrives at the exact moment you need its company.',
    ],
    quote: 'A room without books is like a body without a soul, and a shelf that shares its books is a conversation across time.',
    quoteAttribution: 'Reading Notebook — Opening Entry',
    publishedAt: '2026-12-10',
    readTime: '3 min read',
    status: 'Published',
  },
  {
    id: 'journal-02',
    slug: 'on-returning-to-khaled-hosseini',
    title: 'On Returning to Khaled Hosseini: Memory, Loss & Endurance',
    type: 'Book Review',
    excerpt:
      'Revisiting The Kite Runner and A Thousand Splendid Suns reminds us how quietly great fiction holds both heartbreak and tenderness.',
    content: [
      'Few contemporary novelists balance sweeping historical upheaval with such intimate domestic detail as Khaled Hosseini. Reading The Kite Runner alongside A Thousand Splendid Suns reveals two complementary portraits of loyalty.',
      'Where The Kite Runner examines the long shadow of childhood guilt and the courage required to seek atonement, A Thousand Splendid Suns turns its gaze toward the quiet, unyielding solidarity between two women navigating decades of turbulence.',
      'If you have never read either, start with whichever title calls to you first—and keep a quiet evening free for the final hundred pages.',
    ],
    relatedBookId: 'book-01',
    publishedAt: '2026-12-03',
    readTime: '4 min read',
    status: 'Published',
  },
  {
    id: 'journal-03',
    slug: 'five-books-for-slow-rainy-afternoons',
    title: 'Five Books from the Shelves for Slow, Quiet Afternoons',
    type: 'Recommendation',
    excerpt:
      'From Emily Henry’s sharp, sunlit dialogue to Donna Tartt’s atmospheric autumn prose—five picks suited to unhurried reading.',
    content: [
      'Some afternoons ask for brisk plot twists; others ask for atmosphere, witty banter, or the steady pull of a generational saga.',
      '1. Book Lovers by Emily Henry — for readers who adore sharp dialogue and literary inside jokes.',
      '2. Divine Rivals by Rebecca Ross — for lyrical letters and quiet devotion set against a mythic backdrop.',
      '3. The Secret History by Donna Tartt — for immersive, slow-burning autumn atmosphere.',
      '4. Pachinko by Min Jin Lee — for a sweeping family chronicle you will not want to put down.',
      '5. The Way to Patience and Gratitude — for calm, unhurried reflection one chapter at a time.',
    ],
    relatedBookId: 'book-03',
    publishedAt: '2026-11-24',
    readTime: '3 min read',
    status: 'Published',
  },
  {
    id: 'journal-04',
    slug: 'margin-notes-on-patience-and-attention',
    title: 'Margin Notes: Reading Slowly in an Impatient Season',
    type: 'Reading Reflection',
    excerpt:
      'Notes on why reading fewer pages with fuller attention transforms how we remember what we read.',
    content: [
      'In a culture that measures reading by annual quotas, it is easy to rush past sentences that deserve a pause. Lately, I have been keeping a small notebook beside my reading chair—not to summarize chapters, but to copy down a single paragraph that shifted my perspective.',
      'Pairing Tony Buzan’s memory and mind-mapping principles with slow literary reading creates an unexpected harmony: you read for pleasure first, and retain what matters most without effort.',
    ],
    quote: 'Read not to contradict and confute; nor to believe and take for granted; but to weigh and consider.',
    quoteAttribution: 'Francis Bacon',
    relatedBookId: 'book-17',
    publishedAt: '2026-11-15',
    readTime: '2 min read',
    status: 'Published',
  },
  {
    id: 'journal-05',
    slug: 'favourite-literary-quotes-autumn-edition',
    title: 'Commonplace Book: Lines Worth Returning To',
    type: 'Literary Quote',
    excerpt:
      'A curated handful of sentences gathered from classics and contemporary novels across the library shelves.',
    content: [
      'Every reader eventually keeps a commonplace book—a quiet archive of lines that felt too true to leave behind.',
      'This entry gathers brief passages from the Classic Literature and Fiction shelves, each chosen for its clarity and resonance. Future editions will be published directly from the library’s editorial desk.',
    ],
    quote: 'There is no friend as loyal as a book.',
    quoteAttribution: 'Ernest Hemingway',
    publishedAt: '2026-11-04',
    readTime: '2 min read',
    status: 'Published',
  },
];
