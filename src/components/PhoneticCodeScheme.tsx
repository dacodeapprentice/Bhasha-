import {
  type Dispatch,
  Fragment,
  type SetStateAction,
  useMemo,
  useState,
} from 'react';
import { Printer, Search, X } from 'lucide-react';

export type PhoneticScope = 'all' | 'vowels' | 'consonants' | 'modifiers';

export interface PhoneticRow {
  id: string;
  symbol: string;
  code: string;
  name: string;
  category: 'vowels' | 'consonants' | 'modifiers';
  section: string;
  groupLabel: string;
  howToPronounce: string;
  englishCue: string;
  hindiExample: string;
}

export interface PhoneticViewState {
  scope: PhoneticScope;
  selectedId: string;
  query: string;
}

export const DEFAULT_PHONETIC_STATE: PhoneticViewState = {
  scope: 'all',
  selectedId: 'ipa-retroflex-t',
  query: '',
};

// Organized linguistically: front vowels -> central & back vowels -> stops (front-to-back) -> affricates -> nasals -> taps/approximants -> fricatives -> modifiers
const PHONETIC_ROWS: PhoneticRow[] = [
  // 1. Front Vowels (short & long pairs)
  {
    id: 'ipa-i-short',
    symbol: 'ɪ',
    code: 'U+026A',
    name: 'Near-close front vowel',
    category: 'vowels',
    section: '1. Front Vowels (Short & Long Pairs)',
    groupLabel: 'Vowel',
    howToPronounce: 'Quick, relaxed “ih” sound with the tongue slightly lower than “ee.”',
    englishCue: 's**i**t /sɪt/ · b**i**t /bɪt/',
    hindiExample: 'दिन · din /d̪ɪn/ (“day”)',
  },
  {
    id: 'ipa-i-long',
    symbol: 'iː',
    code: 'U+0069 U+02D0',
    name: 'Long close front vowel',
    category: 'vowels',
    section: '1. Front Vowels (Short & Long Pairs)',
    groupLabel: 'Vowel',
    howToPronounce: 'Spread lips slightly and hold a crisp “ee” sound roughly twice as long.',
    englishCue: 's**ee** /siː/ · b**ee**t /biːt/',
    hindiExample: 'पानी · pānī /pɑːniː/ (“water”)',
  },
  {
    id: 'ipa-e-long',
    symbol: 'eː',
    code: 'U+0065 U+02D0',
    name: 'Long close-mid front vowel',
    category: 'vowels',
    section: '1. Front Vowels (Short & Long Pairs)',
    groupLabel: 'Vowel',
    howToPronounce: 'Pure, steady “ay” sound without gliding up into an “ee” at the end.',
    englishCue: 'caf**é** /kæfeː/ · Spanish m**e**sa',
    hindiExample: 'देश · deś /d̪eːʃ/ (“country”)',
  },
  {
    id: 'ipa-epsilon',
    symbol: 'ɛ',
    code: 'U+025B',
    name: 'Open-mid front vowel',
    category: 'vowels',
    section: '1. Front Vowels (Short & Long Pairs)',
    groupLabel: 'Vowel',
    howToPronounce: 'Open “eh / ae” sound with the jaw dropped slightly more than “ay.”',
    englishCue: 'b**e**d /bɛd/ · r**e**d /ɹɛd/',
    hindiExample: 'है · hai /ɦɛː/ (“is”)',
  },
  {
    id: 'ipa-ash',
    symbol: 'æ',
    code: 'U+00E6',
    name: 'Near-open front vowel',
    category: 'vowels',
    section: '1. Front Vowels (Short & Long Pairs)',
    groupLabel: 'Vowel',
    howToPronounce: 'Flat, wide-open “a” sound; keep the front of the tongue low.',
    englishCue: 'c**a**t /kæt/ · m**a**p /mæp/',
    hindiExample: 'बॅग · bæg /bæɡ/ (“bag,” loanword)',
  },

  // 2. Central & Back Vowels (short & long pairs)
  {
    id: 'ipa-schwa',
    symbol: 'ə',
    code: 'U+0259',
    name: 'Schwa (mid central vowel)',
    category: 'vowels',
    section: '2. Central & Back Vowels (Short & Long Pairs)',
    groupLabel: 'Vowel',
    howToPronounce: 'Soft, relaxed, neutral “uh” sound with the mouth resting naturally.',
    englishCue: '**a**bout /əˈbaʊt/ · sof**a** /ˈsoʊfə/',
    hindiExample: 'कम · kam /kəm/ (“less”)',
  },
  {
    id: 'ipa-a-long',
    symbol: 'ɑː',
    code: 'U+0251 U+02D0',
    name: 'Long open back vowel',
    category: 'vowels',
    section: '2. Central & Back Vowels (Short & Long Pairs)',
    groupLabel: 'Vowel',
    howToPronounce: 'Drop your jaw wide and hold an open “aa / ah” sound from the back.',
    englishCue: 'f**a**ther /ˈfɑːðə/ · c**a**lm /kɑːm/',
    hindiExample: 'नाम · nām /nɑːm/ (“name”)',
  },
  {
    id: 'ipa-u-short',
    symbol: 'ʊ',
    code: 'U+028A',
    name: 'Near-close back rounded vowel',
    category: 'vowels',
    section: '2. Central & Back Vowels (Short & Long Pairs)',
    groupLabel: 'Vowel',
    howToPronounce: 'Short, gentle “oo” sound with slightly relaxed lips.',
    englishCue: 'p**u**t /pʊt/ · b**oo**k /bʊk/',
    hindiExample: 'कुछ · kuch /kʊtʃʰ/ (“some”)',
  },
  {
    id: 'ipa-u-long',
    symbol: 'uː',
    code: 'U+0075 U+02D0',
    name: 'Long close back rounded vowel',
    category: 'vowels',
    section: '2. Central & Back Vowels (Short & Long Pairs)',
    groupLabel: 'Vowel',
    howToPronounce: 'Push lips forward firmly and hold a clear long “oo” sound.',
    englishCue: 'f**oo**d /fuːd/ · m**oo**n /muːn/',
    hindiExample: 'फूल · phūl /pʰuːl/ (“flower”)',
  },
  {
    id: 'ipa-open-o',
    symbol: 'ɔ',
    code: 'U+0254',
    name: 'Open-mid back rounded vowel',
    category: 'vowels',
    section: '2. Central & Back Vowels (Short & Long Pairs)',
    groupLabel: 'Vowel',
    howToPronounce: 'Round the lips loosely for a short open “aw / o” sound.',
    englishCue: 'l**aw** /lɔː/ · h**o**t /hɔt/',
    hindiExample: 'कॉफ़ी · kŏfī /kɔfiː/ (“coffee”)',
  },
  {
    id: 'ipa-o-long',
    symbol: 'oː',
    code: 'U+006F U+02D0',
    name: 'Long close-mid back vowel',
    category: 'vowels',
    section: '2. Central & Back Vowels (Short & Long Pairs)',
    groupLabel: 'Vowel',
    howToPronounce: 'Pure, rounded “oh” sound held steady without turning into “ow.”',
    englishCue: 'g**o** /ɡoː/ · Spanish **o**so',
    hindiExample: 'लोग · log /loːɡ/ (“people”)',
  },

  // 3. Stops / Plosives (front-to-back mouth position)
  {
    id: 'ipa-p',
    symbol: 'p',
    code: 'U+0070',
    name: 'Voiceless bilabial plosive',
    category: 'consonants',
    section: '3. Stops / Plosives (Lips → Teeth → Curled → Back)',
    groupLabel: 'Consonant',
    howToPronounce: 'Press both lips together and release with no big puff of air.',
    englishCue: 's**p**in /spɪn/ (softer than “pin”)',
    hindiExample: 'पानी · pānī /pɑːniː/ (“water”)',
  },
  {
    id: 'ipa-b',
    symbol: 'b',
    code: 'U+0062',
    name: 'Voiced bilabial plosive',
    category: 'consonants',
    section: '3. Stops / Plosives (Lips → Teeth → Curled → Back)',
    groupLabel: 'Consonant',
    howToPronounce: 'Press both lips together and release while vibrating your vocal cords.',
    englishCue: '**b**oat /boʊt/ · **b**ack /bæk/',
    hindiExample: 'बोल · bol /boːl/ (“speak”)',
  },
  {
    id: 'ipa-dental-t',
    symbol: 't̪',
    code: 'U+0074 U+032A',
    name: 'Voiceless dental plosive',
    category: 'consonants',
    section: '3. Stops / Plosives (Lips → Teeth → Curled → Back)',
    groupLabel: 'Hindi Key Sound',
    howToPronounce: 'Touch the tip of your tongue flat against the back of your upper front teeth.',
    englishCue: 'Spanish **t**res · French **t**u',
    hindiExample: 'तीन · tīn /t̪iːn/ (“three”)',
  },
  {
    id: 'ipa-dental-d',
    symbol: 'd̪',
    code: 'U+0064 U+032A',
    name: 'Voiced dental plosive',
    category: 'consonants',
    section: '3. Stops / Plosives (Lips → Teeth → Curled → Back)',
    groupLabel: 'Hindi Key Sound',
    howToPronounce: 'Same teeth position as /t̪/, voiced softly with vocal cord vibration.',
    englishCue: 'Spanish **d**os · French **d**eux',
    hindiExample: 'दिल · dil /d̪ɪl/ (“heart”)',
  },
  {
    id: 'ipa-retroflex-t',
    symbol: 'ʈ',
    code: 'U+0288',
    name: 'Voiceless retroflex plosive',
    category: 'consonants',
    section: '3. Stops / Plosives (Lips → Teeth → Curled → Back)',
    groupLabel: 'Hindi Key Sound',
    howToPronounce: 'Curl the tip of your tongue back toward the hard roof of your mouth, then tap.',
    englishCue: 'Heavy **t** in **t**ry (curled farther back)',
    hindiExample: 'टीम · ṭīm /ʈiːm/ (“team”)',
  },
  {
    id: 'ipa-retroflex-d',
    symbol: 'ɖ',
    code: 'U+0256',
    name: 'Voiced retroflex plosive',
    category: 'consonants',
    section: '3. Stops / Plosives (Lips → Teeth → Curled → Back)',
    groupLabel: 'Hindi Key Sound',
    howToPronounce: 'Curl the tip of your tongue back to the roof and release with voice.',
    englishCue: 'Deep **d** in **d**ry (curled farther back)',
    hindiExample: 'डाल · ḍāl /ɖɑːl/ (“branch”)',
  },
  {
    id: 'ipa-k',
    symbol: 'k',
    code: 'U+006B',
    name: 'Voiceless velar plosive',
    category: 'consonants',
    section: '3. Stops / Plosives (Lips → Teeth → Curled → Back)',
    groupLabel: 'Consonant',
    howToPronounce: 'Stop airflow at the soft back palate and release cleanly without a puff.',
    englishCue: 's**k**ip /skɪp/ (crisp, unaspirated)',
    hindiExample: 'काम · kām /kɑːm/ (“work”)',
  },
  {
    id: 'ipa-g',
    symbol: 'ɡ',
    code: 'U+0261',
    name: 'Voiced velar plosive',
    category: 'consonants',
    section: '3. Stops / Plosives (Lips → Teeth → Curled → Back)',
    groupLabel: 'Consonant',
    howToPronounce: 'Always a hard “g” from the back palate—never the soft “j” in giant.',
    englishCue: '**g**o /ɡoʊ/ · **g**ift /ɡɪft/',
    hindiExample: 'गाना · gānā /ɡɑːnɑː/ (“song”)',
  },

  // 4. Affricates
  {
    id: 'ipa-ch',
    symbol: 'tʃ',
    code: 'U+0074 U+0283',
    name: 'Voiceless postalveolar affricate',
    category: 'consonants',
    section: '4. Affricates',
    groupLabel: 'Consonant',
    howToPronounce: 'Quickly blend a /t/ release right into a soft “sh” sound.',
    englishCue: '**ch**air /tʃɛə/ · **ch**in /tʃɪn/',
    hindiExample: 'चार · cār /tʃɑːɾ/ (“four”)',
  },
  {
    id: 'ipa-j-affricate',
    symbol: 'dʒ',
    code: 'U+0064 U+0292',
    name: 'Voiced postalveolar affricate',
    category: 'consonants',
    section: '4. Affricates',
    groupLabel: 'Consonant',
    howToPronounce: 'Quickly blend a voiced /d/ release right into a “zh” sound.',
    englishCue: '**j**am /dʒæm/ · **g**em /dʒɛm/',
    hindiExample: 'जल · jal /dʒəl/ (“water”)',
  },

  // 5. Nasals (front-to-back mouth position)
  {
    id: 'ipa-m',
    symbol: 'm',
    code: 'U+006D',
    name: 'Bilabial nasal',
    category: 'consonants',
    section: '5. Nasals (Lips → Teeth → Curled → Back)',
    groupLabel: 'Consonant',
    howToPronounce: 'Close both lips and hum the sound gently through your nose.',
    englishCue: '**m**an /mæn/ · na**m**e /neɪm/',
    hindiExample: 'मेरा · merā /meːɾɑː/ (“my”)',
  },
  {
    id: 'ipa-n',
    symbol: 'n',
    code: 'U+006E',
    name: 'Alveolar / dental nasal',
    category: 'consonants',
    section: '5. Nasals (Lips → Teeth → Curled → Back)',
    groupLabel: 'Consonant',
    howToPronounce: 'Rest tongue tip behind the upper teeth and let air hum through the nose.',
    englishCue: '**n**ice /naɪs/ · te**n** /tɛn/',
    hindiExample: 'नमक · namak /nəmək/ (“salt”)',
  },
  {
    id: 'ipa-retroflex-n',
    symbol: 'ɳ',
    code: 'U+0273',
    name: 'Retroflex nasal',
    category: 'consonants',
    section: '5. Nasals (Lips → Teeth → Curled → Back)',
    groupLabel: 'Hindi Key Sound',
    howToPronounce: 'Say “n” while curling your tongue tip back toward the roof of the mouth.',
    englishCue: 'No exact English match; curled “n”',
    hindiExample: 'गण · gaṇ /ɡəɳ/ (“group”)',
  },
  {
    id: 'ipa-ng',
    symbol: 'ŋ',
    code: 'U+014B',
    name: 'Velar nasal',
    category: 'consonants',
    section: '5. Nasals (Lips → Teeth → Curled → Back)',
    groupLabel: 'Consonant',
    howToPronounce: 'Raise the back of the tongue to the soft palate and hum through the nose.',
    englishCue: 'si**ng** /sɪŋ/ · thi**ng** /θɪŋ/',
    hindiExample: 'रंग · raṅg /ɾəŋɡ/ (“color”)',
  },

  // 6. Taps, Flaps & Approximants
  {
    id: 'ipa-tap-r',
    symbol: 'ɾ',
    code: 'U+027E',
    name: 'Alveolar tap / flap',
    category: 'consonants',
    section: '6. Taps, Flaps & Approximants',
    groupLabel: 'Hindi Key Sound',
    howToPronounce: 'Give the gum ridge one quick, light flick with the tongue tip—don’t bunch it.',
    englishCue: 'American be**tt**er · Spanish pe**r**o',
    hindiExample: 'रात · rāt /ɾɑːt̪/ (“night”)',
  },
  {
    id: 'ipa-retroflex-flap',
    symbol: 'ɽ',
    code: 'U+027D',
    name: 'Retroflex flap',
    category: 'consonants',
    section: '6. Taps, Flaps & Approximants',
    groupLabel: 'Hindi Key Sound',
    howToPronounce: 'Curl the tongue tip back and flick it forward once briskly (between r and d).',
    englishCue: 'Quick flapped “r/d” (distinct from /ɾ/)',
    hindiExample: 'बड़ा · baṛā /bəɽɑː/ (“big”)',
  },
  {
    id: 'ipa-l',
    symbol: 'l',
    code: 'U+006C',
    name: 'Alveolar lateral approximant',
    category: 'consonants',
    section: '6. Taps, Flaps & Approximants',
    groupLabel: 'Consonant',
    howToPronounce: 'Touch tongue tip lightly behind upper teeth and let air flow past the sides.',
    englishCue: '**l**ight /laɪt/ · **l**eaf /liːf/',
    hindiExample: 'लाल · lāl /lɑːl/ (“red”)',
  },
  {
    id: 'ipa-v',
    symbol: 'ʋ',
    code: 'U+028B',
    name: 'Labiodental approximant',
    category: 'consonants',
    section: '6. Taps, Flaps & Approximants',
    groupLabel: 'Hindi Key Sound',
    howToPronounce: 'Bring bottom lip gently near upper teeth without friction—halfway between “v” and “w.”',
    englishCue: 'Soft **v/w** blend (gentle lip contact)',
    hindiExample: 'हवा · havā /ɦəʋɑː/ (“wind”)',
  },
  {
    id: 'ipa-y',
    symbol: 'j',
    code: 'U+006A',
    name: 'Palatal approximant',
    category: 'consonants',
    section: '6. Taps, Flaps & Approximants',
    groupLabel: 'Consonant',
    howToPronounce: 'Always read as English “y” — watch out, it looks like the letter j!',
    englishCue: '**y**es /jɛs/ · **y**ou /juː/',
    hindiExample: 'या · yā /jɑː/ (“or”)',
  },

  // 7. Fricatives (front-to-back mouth position)
  {
    id: 'ipa-f',
    symbol: 'f',
    code: 'U+0066',
    name: 'Voiceless labiodental fricative',
    category: 'consonants',
    section: '7. Fricatives (Lips → Teeth → Roof → Throat)',
    groupLabel: 'Consonant',
    howToPronounce: 'Rest upper teeth gently on lower lip and blow steady unvoiced air through.',
    englishCue: '**f**an /fæn/ · **ph**oto /ˈfoʊtoʊ/',
    hindiExample: 'सफ़र · safar /səfəɾ/ (“journey”)',
  },
  {
    id: 'ipa-theta',
    symbol: 'θ',
    code: 'U+03B8',
    name: 'Voiceless dental fricative',
    category: 'consonants',
    section: '7. Fricatives (Lips → Teeth → Roof → Throat)',
    groupLabel: 'Universal (English)',
    howToPronounce: 'Rest tongue tip lightly between your teeth and blow air softly (no voice).',
    englishCue: '**th**ink /θɪŋk/ · ba**th** /bɑːθ/',
    hindiExample: 'English dictionary sound (distinct from /t̪ʰ/)',
  },
  {
    id: 'ipa-eth',
    symbol: 'ð',
    code: 'U+00F0',
    name: 'Voiced dental fricative',
    category: 'consonants',
    section: '7. Fricatives (Lips → Teeth → Roof → Throat)',
    groupLabel: 'Universal (English)',
    howToPronounce: 'Same between-the-teeth shape as /θ/, adding voice vibration.',
    englishCue: '**th**is /ðɪs/ · fa**th**er /ˈfɑːðə/',
    hindiExample: 'English dictionary sound (distinct from /d̪/)',
  },
  {
    id: 'ipa-s',
    symbol: 's',
    code: 'U+0073',
    name: 'Voiceless alveolar fricative',
    category: 'consonants',
    section: '7. Fricatives (Lips → Teeth → Roof → Throat)',
    groupLabel: 'Consonant',
    howToPronounce: 'Send a thin, sharp hiss of air past the gum ridge behind your front teeth.',
    englishCue: '**s**un /sʌn/ · bu**s** /bʌs/',
    hindiExample: 'सात · sāt /sɑːt̪/ (“seven”)',
  },
  {
    id: 'ipa-z',
    symbol: 'z',
    code: 'U+007A',
    name: 'Voiced alveolar fricative',
    category: 'consonants',
    section: '7. Fricatives (Lips → Teeth → Roof → Throat)',
    groupLabel: 'Consonant',
    howToPronounce: 'Same position as /s/, with steady voice vibration like a buzzing bee.',
    englishCue: '**z**oo /zuː/ · **z**ero /ˈzɪəɹoʊ/',
    hindiExample: 'ज़िंदगी · zindagī /zɪnd̪əɡiː/ (“life”)',
  },
  {
    id: 'ipa-sh',
    symbol: 'ʃ',
    code: 'U+0283',
    name: 'Voiceless postalveolar fricative',
    category: 'consonants',
    section: '7. Fricatives (Lips → Teeth → Roof → Throat)',
    groupLabel: 'Consonant',
    howToPronounce: 'Pull tongue tip slightly back and round the lips softly for a hush sound.',
    englishCue: '**sh**oe /ʃuː/ · wi**sh** /wɪʃ/',
    hindiExample: 'शांति · śānti /ʃɑːnt̪iː/ (“peace”)',
  },
  {
    id: 'ipa-zh',
    symbol: 'ʒ',
    code: 'U+0292',
    name: 'Voiced postalveolar fricative',
    category: 'consonants',
    section: '7. Fricatives (Lips → Teeth → Roof → Throat)',
    groupLabel: 'Consonant',
    howToPronounce: 'Same mouth shape as /ʃ/, with your vocal cords buzzing smoothly.',
    englishCue: 'mea**s**ure /ˈmɛʒə/ · vi**si**on /ˈvɪʒən/',
    hindiExample: 'Rare in Hindi; common in English guides',
  },
  {
    id: 'ipa-voiced-h',
    symbol: 'ɦ',
    code: 'U+0266',
    name: 'Voiced glottal fricative',
    category: 'consonants',
    section: '7. Fricatives (Lips → Teeth → Roof → Throat)',
    groupLabel: 'Hindi Key Sound',
    howToPronounce: 'Release a warm, gently voiced “h” sigh directly from the throat.',
    englishCue: 'a**h**ead /əˈɦɛd/ · be**h**ind /bɪˈɦaɪnd/',
    hindiExample: 'हम · ham /ɦəm/ (“we”)',
  },

  // 8. Modifiers (Airflow, Length, Nasal, Stress)
  {
    id: 'ipa-aspirated',
    symbol: 'ʰ',
    code: 'U+02B0',
    name: 'Aspiration (unvoiced puff)',
    category: 'modifiers',
    section: '8. Key Modifiers (Airflow, Length, Nasal & Stress)',
    groupLabel: 'Hindi Key Sound',
    howToPronounce: 'Follow a voiceless consonant (/p, t̪, ʈ, k, tʃ/) with a crisp burst of air.',
    englishCue: '**p**in /pʰɪn/ (hold a paper to feel the puff)',
    hindiExample: 'फल · phal /pʰəl/ (“fruit”)',
  },
  {
    id: 'ipa-breathy',
    symbol: 'ʱ',
    code: 'U+02B1',
    name: 'Breathy voice (voiced puff)',
    category: 'modifiers',
    section: '8. Key Modifiers (Airflow, Length, Nasal & Stress)',
    groupLabel: 'Hindi Key Sound',
    howToPronounce: 'Follow a voiced consonant (/b, d̪, ɖ, ɡ, dʒ/) with a warm sigh of breath.',
    englishCue: 'Like saying “**b**ee-**h**ive” with no pause',
    hindiExample: 'भारत · bhārat /bʱɑːɾət̪/ (“India”)',
  },
  {
    id: 'ipa-length',
    symbol: 'ː',
    code: 'U+02D0',
    name: 'Length mark',
    category: 'modifiers',
    section: '8. Key Modifiers (Airflow, Length, Nasal & Stress)',
    groupLabel: 'Modifier',
    howToPronounce: 'Hold the vowel right before it roughly twice as long as a short vowel.',
    englishCue: 's**ea** /siː/ vs. s**i**t /sɪt/',
    hindiExample: 'काम · kām /kɑːm/ vs. कम /kəm/',
  },
  {
    id: 'ipa-nasal',
    symbol: '◌̃',
    code: 'U+0303',
    name: 'Nasalization tilde',
    category: 'modifiers',
    section: '8. Key Modifiers (Airflow, Length, Nasal & Stress)',
    groupLabel: 'Modifier',
    howToPronounce: 'While saying the vowel, let soft air escape through your nose at the same time.',
    englishCue: 'French bo**n** /bɔ̃/ · Portuguese s**im**',
    hindiExample: 'हाँ · hā̃ /ɦɑː̃/ (“yes”)',
  },
  {
    id: 'ipa-stress',
    symbol: 'ˈ',
    code: 'U+02C8',
    name: 'Primary stress mark',
    category: 'modifiers',
    section: '8. Key Modifiers (Airflow, Length, Nasal & Stress)',
    groupLabel: 'Modifier',
    howToPronounce: 'Put the strongest beat and slightly higher pitch on the syllable right AFTER ˈ.',
    englishCue: '**ˈ**tea·cher /ˈtiːtʃə/ · re**ˈ**cord /ɹɪˈkɔːd/',
    hindiExample: 'Used in multi-syllable dictionary guides',
  },
];

// Concise pronunciation cue displayed below each icon in the compact Cayley quick-lookup grid
const PHONETIC_QUICK_CUES: Record<string, string> = {
  'ipa-i-short': '“i” · sit',
  'ipa-i-long': '“ee” · see',
  'ipa-e-long': '“ay” · café',
  'ipa-epsilon': '“eh” · bed',
  'ipa-ash': '“a” · cat',
  'ipa-schwa': '“uh” · about',
  'ipa-a-long': '“aa” · father',
  'ipa-u-short': '“u” · put',
  'ipa-u-long': '“oo” · food',
  'ipa-open-o': '“aw” · law',
  'ipa-o-long': '“o” · go',
  'ipa-p': '“p” · spin',
  'ipa-b': '“b” · boat',
  'ipa-dental-t': 'teeth “t”',
  'ipa-dental-d': 'teeth “d”',
  'ipa-retroflex-t': 'curl “t”',
  'ipa-retroflex-d': 'curl “d”',
  'ipa-k': '“k” · skip',
  'ipa-g': 'hard “g”',
  'ipa-ch': '“ch” · chair',
  'ipa-j-affricate': '“j” · jam',
  'ipa-m': '“m” · man',
  'ipa-n': '“n” · nice',
  'ipa-retroflex-n': 'curl “n”',
  'ipa-ng': '“ng” · sing',
  'ipa-tap-r': 'tap “r”',
  'ipa-retroflex-flap': 'flick “ṛ”',
  'ipa-l': '“l” · light',
  'ipa-v': 'soft v/w',
  'ipa-y': '“y” · yes',
  'ipa-f': '“f” · fan',
  'ipa-theta': '“th” · think',
  'ipa-eth': '“th” · this',
  'ipa-s': '“s” · sun',
  'ipa-z': '“z” · zoo',
  'ipa-sh': '“sh” · shoe',
  'ipa-zh': '“s” · measure',
  'ipa-voiced-h': '“h” · ahead',
  'ipa-aspirated': 'puff · /pʰ/',
  'ipa-breathy': 'sigh · /bʱ/',
  'ipa-length': 'hold 2×',
  'ipa-nasal': 'nasal · ã',
  'ipa-stress': 'beat after',
};

function renderHighlightedCue(text: string) {
  const parts = text.split(/(\*\*[^*]+\*\*)/g);
  return parts.map((part, i) => {
    if (part.startsWith('**') && part.endsWith('**')) {
      return (
        <strong key={i} className="font-semibold text-slate-900">
          {part.slice(2, -2)}
        </strong>
      );
    }
    return <span key={i}>{part}</span>;
  });
}

export interface PhoneticCodeSchemeProps {
  state?: PhoneticViewState;
  onStateChange?: Dispatch<SetStateAction<PhoneticViewState>>;
}

export function PhoneticCodeScheme({
  state,
  onStateChange,
}: PhoneticCodeSchemeProps = {}) {
  const [internalState, setInternalState] = useState<PhoneticViewState>(
    DEFAULT_PHONETIC_STATE
  );
  const viewState = state ?? internalState;
  const setViewState = onStateChange ?? setInternalState;

  const { scope, selectedId, query } = viewState;

  const filteredRows = useMemo(() => {
    const q = query.trim().toLowerCase();
    return PHONETIC_ROWS.filter((row) => {
      if (scope !== 'all' && row.category !== scope) return false;
      if (!q) return true;
      return (
        row.symbol.toLowerCase().includes(q) ||
        row.code.toLowerCase().includes(q) ||
        row.name.toLowerCase().includes(q) ||
        row.howToPronounce.toLowerCase().includes(q) ||
        row.englishCue.toLowerCase().includes(q) ||
        row.hindiExample.toLowerCase().includes(q) ||
        row.groupLabel.toLowerCase().includes(q) ||
        row.section.toLowerCase().includes(q)
      );
    });
  }, [query, scope]);

  const setScope = (nextScope: PhoneticScope) =>
    setViewState((prev) => ({ ...prev, scope: nextScope }));
  const setSelectedId = (id: string) =>
    setViewState((prev) => ({ ...prev, selectedId: prev.selectedId === id ? '' : id }));
  const setQuery = (q: string) =>
    setViewState((prev) => ({ ...prev, query: q }));

  const jumpToRow = (id: string) => {
    setViewState((prev) => ({ ...prev, selectedId: id }));
    const rowEl = document.getElementById(`phonetic-row-${id}`);
    if (rowEl) {
      rowEl.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
  };

  const quickSections = useMemo(() => {
    const groups: Array<{ title: string; items: PhoneticRow[] }> = [];
    for (const row of filteredRows) {
      const last = groups[groups.length - 1];
      if (!last || last.title !== row.section) {
        groups.push({ title: row.section, items: [row] });
      } else {
        last.items.push(row);
      }
    }
    return groups;
  }, [filteredRows]);

  const vowelCount = PHONETIC_ROWS.filter((r) => r.category === 'vowels').length;
  const consonantCount = PHONETIC_ROWS.filter((r) => r.category === 'consonants').length;
  const modifierCount = PHONETIC_ROWS.filter((r) => r.category === 'modifiers').length;

  return (
    <figure
      aria-labelledby="phonetic-scheme-title"
      className="mt-10 rounded-2xl border border-slate-200 bg-white p-5 sm:p-7 print:border-slate-300"
    >
      {/* Scheme Header & Controls */}
      <div className="flex flex-col gap-4 border-b border-slate-200 pb-5">
        <div className="flex flex-col gap-3 md:flex-row md:items-end md:justify-between">
          <div>
            <p className="text-xs font-medium text-teal-800">
              IPA Reference Table · Printable Study Scheme
            </p>
            <h3
              id="phonetic-scheme-title"
              className="mt-1 font-display text-xl font-semibold tracking-tight text-slate-900 sm:text-2xl"
            >
              Common Phonetic Symbols &amp; How to Pronounce Them
            </h3>
            <p className="mt-1.5 max-w-[66ch] text-sm leading-relaxed text-slate-600">
              Ordered from front to back of the mouth—vowels in short/long pairs,
              consonants by sound family, and key modifiers at the end. Click any
              row to highlight it while studying.
            </p>
          </div>

          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex min-h-[38px] shrink-0 items-center gap-1.5 self-start rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 whitespace-nowrap transition-colors duration-150 hover:bg-slate-50 hover:text-slate-900 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-700 md:self-auto print:hidden"
          >
            <Printer className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Print Scheme</span>
          </button>
        </div>

        {/* Filter Tabs + Search */}
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between print:hidden">
          <div className="flex flex-wrap items-center gap-1 rounded-lg bg-slate-100 p-1">
            {(
              [
                { id: 'all', label: `All (${PHONETIC_ROWS.length})` },
                { id: 'vowels', label: `Vowels (${vowelCount})` },
                { id: 'consonants', label: `Consonants (${consonantCount})` },
                { id: 'modifiers', label: `Modifiers (${modifierCount})` },
              ] as const
            ).map((tab) => {
              const isSelected = scope === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setScope(tab.id)}
                  aria-pressed={isSelected}
                  className={`min-h-[32px] rounded-md px-2.5 py-1 text-xs font-medium whitespace-nowrap shrink-0 transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-700 ${
                    isSelected
                      ? 'bg-white text-slate-900 shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>

          <div className="relative w-full sm:max-w-[260px]">
            <Search
              aria-hidden="true"
              className="pointer-events-none absolute top-1/2 left-3 h-3.5 w-3.5 -translate-y-1/2 text-slate-400"
            />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search icon (ʈ), name, sound..."
              aria-label="Search phonetic icons, names, or pronunciation examples"
              className="w-full rounded-lg border border-slate-200 bg-white py-2 pr-8 pl-8 text-xs text-slate-900 placeholder:text-slate-400 focus:border-teal-700 focus:outline-none focus:ring-2 focus:ring-teal-700/15"
            />
            {query && (
              <button
                type="button"
                onClick={() => setQuery('')}
                aria-label="Clear filter"
                className="absolute top-1/2 right-2 -translate-y-1/2 rounded p-1 text-slate-400 hover:text-slate-700 focus-visible:outline-2 focus-visible:outline-teal-700"
              >
                <X className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Compact Cayley-Style Quick-Lookup Grid */}
      {quickSections.length > 0 && (
        <div className="mt-5">
          <div className="mb-2 flex flex-wrap items-baseline justify-between gap-2">
            <p className="text-[11px] font-semibold tracking-wide text-slate-600 uppercase">
              Quick-Lookup Grid (Icon &amp; Pronunciation)
            </p>
            <p className="text-[11px] text-slate-500 print:hidden">
              Click any cell to jump to its full entry below
            </p>
          </div>

          <div className="overflow-hidden rounded-xl border-t border-l border-slate-300 bg-white print:rounded-none">
            {quickSections.map((group) => (
              <div key={`quick-${group.title}`}>
                <div className="border-r border-b border-slate-200 bg-slate-100/80 px-2.5 py-1 text-[10.5px] font-semibold tracking-wide text-slate-600">
                  {group.title}
                </div>
                <div className="grid grid-cols-3 sm:grid-cols-5 md:grid-cols-7 lg:grid-cols-9">
                  {group.items.map((row) => {
                    const isSelected = selectedId === row.id;
                    return (
                      <button
                        key={`cell-${row.id}`}
                        type="button"
                        onClick={() => jumpToRow(row.id)}
                        aria-label={`/${row.symbol}/ ${row.name}: ${PHONETIC_QUICK_CUES[row.id] ?? ''}`}
                        aria-pressed={isSelected}
                        className={`flex min-h-[68px] flex-col items-center justify-center gap-1 border-r border-b border-slate-200 px-1.5 py-2 text-center transition-colors duration-100 focus-visible:z-10 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-teal-700 ${
                          isSelected
                            ? 'bg-teal-50/90 print:bg-white'
                            : 'bg-white hover:bg-slate-50'
                        }`}
                      >
                        <span className="font-ipa text-lg leading-none font-semibold text-teal-900">
                          /{row.symbol}/
                        </span>
                        <span className="font-ipa text-[10px] leading-tight text-slate-600">
                          {PHONETIC_QUICK_CUES[row.id] ?? row.name}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Spreadsheet / Excel-Style Bordered Detailed Table */}
      <div className="mt-6">
        <p className="mb-2 text-[11px] font-semibold tracking-wide text-slate-600 uppercase">
          Detailed Reference List
        </p>
        <div className="overflow-hidden rounded-xl border border-slate-300 bg-white print:rounded-none">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[820px] border-collapse text-left text-xs">
            <thead>
              <tr className="border-b border-slate-300 bg-slate-100 text-[11px] font-semibold text-slate-700">
                <th className="w-[72px] border-r border-slate-200 px-2 py-2.5 text-center whitespace-nowrap">
                  Icon
                </th>
                <th className="w-[104px] border-r border-slate-200 px-3 py-2.5 whitespace-nowrap">
                  Code
                </th>
                <th className="w-[180px] border-r border-slate-200 px-3 py-2.5 whitespace-nowrap">
                  Name
                </th>
                <th className="border-r border-slate-200 px-3 py-2.5">
                  How to Pronounce
                </th>
                <th className="w-[225px] border-r border-slate-200 px-3 py-2.5">
                  Examples &amp; Pronunciation
                </th>
                <th className="w-[120px] px-3 py-2.5 whitespace-nowrap">
                  Group
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              {filteredRows.length > 0 ? (
                filteredRows.map((row, idx) => {
                  const isSelected = selectedId === row.id;
                  const isHindiKey = row.groupLabel === 'Hindi Key Sound';
                  const prevSection = idx > 0 ? filteredRows[idx - 1].section : null;
                  const showSectionHeader = row.section !== prevSection;

                  return (
                    <Fragment key={row.id}>
                      {showSectionHeader && (
                        <tr className="border-y border-slate-200 bg-slate-100/80">
                          <td
                            colSpan={6}
                            className="px-3 py-1.5 text-[11px] font-semibold tracking-wide text-slate-700"
                          >
                            {row.section}
                          </td>
                        </tr>
                      )}
                      <tr
                        id={`phonetic-row-${row.id}`}
                        onClick={() => setSelectedId(row.id)}
                        className={`scroll-mt-24 cursor-pointer transition-colors duration-100 ${
                          isSelected
                            ? 'bg-teal-50/90 print:bg-white'
                            : idx % 2 === 1
                              ? 'bg-slate-50/55 hover:bg-slate-100/70'
                              : 'bg-white hover:bg-slate-50'
                        }`}
                      >
                        <td className="border-r border-slate-200 px-2 py-2 text-center font-ipa text-base font-semibold text-teal-900 whitespace-nowrap">
                          /{row.symbol}/
                        </td>
                        <td className="border-r border-slate-200 px-3 py-2.5 font-mono text-[11px] font-medium tabular-nums text-slate-700 whitespace-nowrap">
                          {row.code}
                        </td>
                        <td className="border-r border-slate-200 px-3 py-2.5 font-semibold text-slate-900">
                          {row.name}
                        </td>
                        <td className="border-r border-slate-200 px-3 py-2.5 leading-relaxed text-slate-700">
                          {row.howToPronounce}
                        </td>
                        <td className="border-r border-slate-200 px-3 py-2.5 font-ipa leading-snug text-slate-700">
                          <div className="text-slate-900">
                            {renderHighlightedCue(row.englishCue)}
                          </div>
                          <div className="mt-0.5 font-devanagari text-[11px] text-slate-500">
                            {row.hindiExample}
                          </div>
                        </td>
                        <td
                          className={`px-3 py-2.5 text-[11px] font-medium whitespace-nowrap ${
                            isHindiKey ? 'text-teal-800' : 'text-slate-600'
                          }`}
                        >
                          {row.groupLabel}
                        </td>
                      </tr>
                    </Fragment>
                  );
                })
              ) : (
                <tr>
                  <td
                    colSpan={6}
                    className="px-4 py-8 text-center text-xs text-slate-500"
                  >
                    No phonetic symbols match &ldquo;{query}&rdquo;.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
          </div>
        </div>
      </div>
    </figure>
  );
}
