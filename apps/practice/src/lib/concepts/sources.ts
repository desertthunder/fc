import type { Source } from './content';

const OMT = 'Open Music Theory, version 2';
const omt = (title: string, author: string | undefined, slug: string): Source => ({
	title,
	...(author ? { author } : {}),
	publisher: OMT,
	url: `https://viva.pressbooks.pub/openmusictheory/${slug}/`
});

/**
 * Open Music Theory is free to read and licensed CC BY-SA 4.0. Wikipedia is licensed CC BY-SA 4.0 and is the open
 * source for guitar technique. The other pages are free to read, except
 * that some studies show only their abstract. The lessons restate every source in their own words.
 */
export const SOURCES = {
	sequences: omt('Diatonic Sequences in Middles', 'John Peterson', 'chapter/diatonic-sequences'),
	embellishingTones: omt('Embellishing Tones', 'John Peterson', 'chapter/embellishing-tones'),
	majorScales: omt(
		'Major Scales, Scale Degrees, and Key Signatures',
		'Chelsey Hamm and Bryn Hughes',
		'chapter/major-scales'
	),
	minorScales: omt(
		'Minor Scales, Scale Degrees, and Key Signatures',
		'Chelsey Hamm and Bryn Hughes',
		'chapter/minor-scales'
	),
	modes: omt(
		'Introduction to Diatonic Modes and the Chromatic Scale',
		'Chelsey Hamm',
		'chapter/intro-to-diatonic-modes-and-the-chromatic-scale'
	),
	diatonicModes: omt('Diatonic Modes', 'Mark Gotham and Megan Lavengood', 'chapter/diatonic-modes'),
	pentatonic: omt('Pentatonic Harmony', 'Bryn Hughes', 'chapter/pentatonic-harmony'),
	intervals: omt('Intervals', 'Chelsey Hamm and Bryn Hughes', 'chapter/intervals'),
	romanNumerals: omt('Roman Numerals', undefined, 'chapter/roman-numerals'),
	seventhChords: omt('Seventh Chords', undefined, 'chapter/seventh-chords'),
	readingClefs: omt('Reading Clefs', 'Chelsey Hamm', 'chapter/clefs'),
	keyboardAndGrandStaff: omt(
		'The Keyboard and the Grand Staff',
		'Chelsey Hamm',
		'chapter/the-keyboard-and-grand-staff'
	),
	halfAndWholeSteps: omt('Half Steps, Whole Steps, and Accidentals', 'Chelsey Hamm', 'chapter/half-and-whole-steps'),
	triads: omt('Triads', 'Chelsey Hamm', 'chapter/triads'),
	chordSymbols: omt('Chord Symbols', 'Megan Lavengood', 'chapter/chord-symbols'),
	fourChordSchemas: omt('Four-Chord Schemas', 'Bryn Hughes and Megan Lavengood', 'chapter/4-chord-schemas'),
	glossary: omt('Glossary', undefined, 'back-matter/glossary'),
	popRhythm: omt(
		'Rhythm and Meter in Pop Music',
		'Bryn Hughes, Kris Shaffer and Megan Lavengood',
		'chapter/rhythm-and-meter-in-pop-music'
	),
	notatingRhythm: omt('Notating Rhythm', 'Mark Gotham, Chelsey Hamm and Bryn Hughes', 'chapter/notating-rhythm'),
	simpleMeter: omt(
		'Simple Meter and Time Signatures',
		'Mark Gotham, Chelsey Hamm and Kris Shaffer',
		'chapter/simple-meter-and-time-signatures'
	),
	compoundMeter: omt(
		'Compound Meter and Time Signatures',
		'Mark Gotham and Chelsey Hamm',
		'chapter/compound-meters-and-time-signatures'
	),
	otherRhythm: omt(
		'Other Rhythmic Essentials',
		'Mark Gotham, Chelsey Hamm and Bryn Hughes',
		'chapter/other-rhythmic-essentials'
	),
	swingRhythms: omt('Swing Rhythms', 'Megan Lavengood', 'chapter/swing-rhythms'),
	formInPopularMusic: omt(
		'Introduction to Form in Popular Music',
		'Bryn Hughes and Megan Lavengood',
		'chapter/intro-to-form-in-popular-music'
	),
	verseChorusForm: omt('Verse-Chorus Form', 'Bryn Hughes and Megan Lavengood', 'chapter/verse-chorus-form'),
	aabaForm: omt('AABA Form and Strophic Form', 'Bryn Hughes and Megan Lavengood', 'chapter/aaba-and-strophic-form'),
	cadences: omt('Introduction to Harmony, Cadences, and Phrase Endings', 'John Peterson', 'chapter/intro-to-harmony'),
	tension: { title: 'Tension (music)', publisher: 'Wikipedia', url: 'https://en.wikipedia.org/wiki/Tension_(music)' },
	dynamics: {
		title: 'Dynamics (music)',
		publisher: 'Wikipedia',
		url: 'https://en.wikipedia.org/wiki/Dynamics_(music)'
	},
	chordChart: { title: 'Chord chart', publisher: 'Wikipedia', url: 'https://en.wikipedia.org/wiki/Chord_chart' },
	repeatSign: { title: 'Repeat sign', publisher: 'Wikipedia', url: 'https://en.wikipedia.org/wiki/Repeat_sign' },
	tablature: { title: 'Tablature', publisher: 'Wikipedia', url: 'https://en.wikipedia.org/wiki/Tablature' },
	collections: omt(
		'Collections',
		'Mark Gotham, Megan Lavengood, Brian Moseley and Kris Shaffer',
		'chapter/collections'
	),
	jazzScale: { title: 'Jazz scale', publisher: 'Wikipedia', url: 'https://en.wikipedia.org/wiki/Jazz_scale' },
	octatonicScale: {
		title: 'Octatonic scale',
		publisher: 'Wikipedia',
		url: 'https://en.wikipedia.org/wiki/Octatonic_scale'
	},
	harmonicMinorScale: {
		title: 'Harmonic minor scale',
		publisher: 'Wikipedia',
		url: 'https://en.wikipedia.org/wiki/Harmonic_minor_scale'
	},
	harmonicMajorScale: {
		title: 'Harmonic major scale',
		publisher: 'Wikipedia',
		url: 'https://en.wikipedia.org/wiki/Harmonic_major_scale'
	},
	doubleHarmonicScale: {
		title: 'Double harmonic scale',
		publisher: 'Wikipedia',
		url: 'https://en.wikipedia.org/wiki/Double_harmonic_scale'
	},
	hungarianMinorScale: {
		title: 'Hungarian minor scale',
		publisher: 'Wikipedia',
		url: 'https://en.wikipedia.org/wiki/Hungarian_minor_scale'
	},
	tuplet: { title: 'Tuplet', publisher: 'Wikipedia', url: 'https://en.wikipedia.org/wiki/Tuplet' },
	polyrhythm: { title: 'Polyrhythm', publisher: 'Wikipedia', url: 'https://en.wikipedia.org/wiki/Polyrhythm' },
	timeSignature: {
		title: 'Time signature',
		publisher: 'Wikipedia',
		url: 'https://en.wikipedia.org/wiki/Time_signature'
	},
	swungNote: { title: 'Swung note', publisher: 'Wikipedia', url: 'https://en.wikipedia.org/wiki/Swung_note' },
	rudiments: {
		title: 'PAS International Drum Rudiments',
		publisher: 'Percussive Arts Society',
		url: 'https://pas.org/resources/rudiments'
	},
	standardTuning: {
		title: 'Standard tuning',
		publisher: 'Wikipedia',
		url: 'https://en.wikipedia.org/wiki/Standard_tuning'
	},
	stringNames: {
		title: 'Never forget string names again',
		publisher: 'Fender',
		url: 'https://www.fender.com/articles/play/never-forget-string-names-again'
	},
	guitarNotation: {
		title: 'A beginner’s guide to reading guitar music through notation, tab, and chord diagrams',
		publisher: 'Berklee Online Take Note',
		url: 'https://online.berklee.edu/takenote/guitar-notation-basics/'
	},
	guitarTab: { title: 'Guitar tab', publisher: 'Wikipedia', url: 'https://en.wikipedia.org/wiki/Guitar_tab' },
	holdAPick: {
		title: 'Get a grip: how to hold a pick',
		publisher: 'Fender',
		url: 'https://www.fender.com/articles/how-to/get-a-grip-how-to-hold-a-pick'
	},
	alternatePicking: {
		title: 'Alternate picking',
		publisher: 'Wikipedia',
		url: 'https://en.wikipedia.org/wiki/Alternate_picking'
	},
	bowStroke: { title: 'Bow stroke', publisher: 'Wikipedia', url: 'https://en.wikipedia.org/wiki/Bow_stroke' },
	openChord: { title: 'Open chord', publisher: 'Wikipedia', url: 'https://en.wikipedia.org/wiki/Open_chord' },
	firstChords: {
		title: 'How to play guitar chords: the first 8 chords you need to learn',
		author: 'Chris Bird',
		publisher: 'Guitar World',
		url: 'https://www.guitarworld.com/lessons/how-to-play-your-first-guitar-chords'
	},
	chordChanges: {
		title: '5 tips to master chord changes',
		publisher: 'Fender',
		url: 'https://www.fender.com/articles/chords/5-tips-to-master-chord-changes'
	},
	strum: { title: 'Strum', publisher: 'Wikipedia', url: 'https://en.wikipedia.org/wiki/Strum' },
	howToStrum: {
		title: '6 ways to strum like a pro',
		author: 'Nick Stoubis',
		publisher: 'Fender',
		url: 'https://www.fender.com/articles/techniques/how-to-strum-beginner-guitar-tips'
	},
	pendulumStrumming: {
		title: 'Learn “pendulum” strumming – the secret to natural-sounding chords',
		author: 'Jimmy Brown',
		publisher: 'Guitar World',
		url: 'https://www.guitarworld.com/lessons/beginner-lessons/pendulum-strumming'
	},
	fChord: {
		title: 'How to play the F chord on guitar',
		author: 'Dan Macy',
		publisher: 'Fender',
		url: 'https://www.fender.com/articles/chords/learn-how-to-play-f-chord-on-guitar'
	},
	fretboardIntervals: {
		title: 'Guitar fretboard intervals: the complete guide',
		author: 'Giancarlo Facoetti',
		publisher: 'FaChords',
		url: 'https://www.fachords.com/fretboard-intervals/'
	},
	fretboardNotes: {
		title: 'Guitar fretboard notes chart',
		author: 'Giancarlo Facoetti',
		publisher: 'FaChords',
		url: 'https://www.fachords.com/guitar-fretboard-notes/'
	},
	octaves: {
		title: 'How to track notes and play songs with octaves on the guitar',
		author: 'Desi Serna',
		publisher: 'Dummies',
		url: 'https://www.dummies.com/article/academics-the-arts/music/instruments/guitar/how-to-track-notes-and-play-songs-with-octaves-on-the-guitar-155166/'
	},
	triad: { title: 'Triad (music)', publisher: 'Wikipedia', url: 'https://en.wikipedia.org/wiki/Triad_(music)' },
	eMinorChord: {
		title: 'How to play the E minor chord on guitar',
		publisher: 'Fender',
		url: 'https://www.fender.com/articles/chords/learn-how-to-play-e-minor-chord'
	},
	sixteenthStrums: {
		title: 'Where to start with funk guitar',
		author: 'Luke Bowman',
		publisher: 'Premier Guitar',
		url: 'https://www.premierguitar.com/lessons/rhythm/how-to-play-funk-guitar'
	},
	powerChord: { title: 'Power chord', publisher: 'Wikipedia', url: 'https://en.wikipedia.org/wiki/Power_chord' },
	powerChords: {
		title: 'How to play power chords',
		author: 'Chris Bird',
		publisher: 'Guitar World',
		url: 'https://www.guitarworld.com/lessons/power-chords'
	},
	palmMute: { title: 'Palm mute', publisher: 'Wikipedia', url: 'https://en.wikipedia.org/wiki/Palm_mute' },
	dropD: { title: 'Drop D tuning', publisher: 'Wikipedia', url: 'https://en.wikipedia.org/wiki/Drop_D_tuning' },
	tuneToDropD: {
		title: 'Drop D tuning on guitar',
		author: 'Ben Nemeroff',
		publisher: 'Fender',
		url: 'https://www.fender.com/articles/how-to/drop-d-tuning-on-guitar'
	},
	pentatonicScale: {
		title: 'Pentatonic scale',
		publisher: 'Wikipedia',
		url: 'https://en.wikipedia.org/wiki/Pentatonic_scale'
	},
	aMinorPentatonic: {
		title: 'How to play the A minor pentatonic scale on guitar',
		author: 'Ben Nemeroff',
		publisher: 'Fender',
		url: 'https://www.fender.com/articles/scales/a-minor-pentatonic-guitar-scale'
	},
	hammerOn: { title: 'Hammer-on', publisher: 'Wikipedia', url: 'https://en.wikipedia.org/wiki/Hammer-on' },
	pullOff: { title: 'Pull-off', publisher: 'Wikipedia', url: 'https://en.wikipedia.org/wiki/Pull-off' },
	hammerOnsAndPullOffs: {
		title: 'Master hammer-ons and pull-offs',
		author: 'Jeff Owens',
		publisher: 'Fender',
		url: 'https://www.fender.com/articles/techniques/master-hammer-ons-and-pull-offs'
	},
	slides: {
		title: 'Learning to slide: how this legato technique can enhance your sound',
		author: 'Kathy Dickson',
		publisher: 'Guitar World',
		url: 'https://www.guitarworld.com/lessons/learning-slide-how-legato-technique-can-enhance-your-sound'
	},
	stringBending: {
		title: 'String bending',
		publisher: 'Wikipedia',
		url: 'https://en.wikipedia.org/wiki/String_bending'
	},
	bendStrings: {
		title: 'How to bend guitar strings correctly',
		author: 'Stuart Ryan',
		publisher: 'Guitar World',
		url: 'https://www.guitarworld.com/lessons/how-to-bend-guitar-strings'
	},
	vibrato: { title: 'Vibrato', publisher: 'Wikipedia', url: 'https://en.wikipedia.org/wiki/Vibrato' },
	barChord: { title: 'Bar chord', publisher: 'Wikipedia', url: 'https://en.wikipedia.org/wiki/Bar_chord' },
	barreChords: {
		title: 'Barre chords: the 8 movable shapes and how to make them ring',
		publisher: 'MuseScore',
		url: 'https://musescore.com/articles/materials/guitar/barre-chords'
	},
	betterBarreChords: {
		title: 'Barre chords are a great way to play nearly all the chords you need: here’s how to play them better',
		publisher: 'MusicRadar',
		url: 'https://www.musicradar.com/how-to/better-barre-guitar-chords'
	},
	cagedGuide: {
		title: "The Guitarist's Guide to the CAGED System",
		author: 'Mike Cramer',
		publisher: 'Premier Guitar',
		url: 'https://www.premierguitar.com/lessons/guitarists-guide-to-caged'
	},
	cagedScales: {
		title: 'Using the CAGED System to Expand Your Guitar Vocabulary',
		author: 'Robbie Calvo',
		publisher: 'Yamaha',
		url: 'https://hub.yamaha.com/guitars/g-how-to/using-the-caged-system-to-expand-your-guitar-vocabulary/'
	},
	cagedPentatonic: {
		title: 'How to get better at guitar using the CAGED system (Part 2)',
		author: 'David Henriksson',
		publisher: 'Guitar.com',
		url: 'https://guitar.com/lessons/beginner/get-better-guitar-caged-system-part-2'
	},
	connectPentatonic: {
		title: 'How to Connect the Pentatonic Patterns on the Guitar',
		author: 'Desi Serna',
		publisher: 'Dummies',
		url: 'https://www.dummies.com/article/academics-the-arts/music/instruments/guitar/how-to-connect-the-pentatonic-patterns-on-the-guitar-155542'
	},
	majorScalePatterns: {
		title: 'How to Play the Major Scale as Five Smaller Patterns on the Guitar',
		author: 'Desi Serna',
		publisher: 'Dummies',
		url: 'https://www.dummies.com/article/academics-the-arts/music/instruments/guitar/how-to-play-the-major-scale-as-five-smaller-patterns-on-the-guitar-154768/'
	},
	relativeKey: { title: 'Relative key', publisher: 'Wikipedia', url: 'https://en.wikipedia.org/wiki/Relative_key' },
	minorScalesOnGuitar: {
		title: 'Minor Scales on Guitar',
		publisher: 'Study Guitar',
		url: 'https://study-guitar.com/blog/minor-scales-on-guitar/'
	},
	romanNumeralAnalysis: {
		title: 'Roman numeral analysis',
		publisher: 'Wikipedia',
		url: 'https://en.wikipedia.org/wiki/Roman_numeral_analysis'
	},
	majorScaleChords: {
		title: 'Basics of the Chord Sequence of the Major Scale on the Guitar',
		author: 'Desi Serna',
		publisher: 'Dummies',
		url: 'https://www.dummies.com/article/basics-of-the-chord-sequence-of-the-major-scale-on-the-guitar-155130'
	},
	fretboardProgressions: {
		title: 'Achieving Absolute Fretboard Mastery, Part 6',
		author: 'Steve Stine',
		publisher: 'Guitar World',
		url: 'https://www.guitarworld.com/lessons/lessonface-steve-stine-absolute-fretboard-mastery-part-6-chord-progressions-video'
	},
	inversion: {
		title: 'Inversion (music)',
		publisher: 'Wikipedia',
		url: 'https://en.wikipedia.org/wiki/Inversion_(music)'
	},
	voiceLeading: { title: 'Voice leading', publisher: 'Wikipedia', url: 'https://en.wikipedia.org/wiki/Voice_leading' },
	whyTriads: {
		title: 'Fretboard Workshop: Why Triads are Essential',
		author: 'Alex Nolan',
		publisher: 'Premier Guitar',
		url: 'https://www.premierguitar.com/fretboard-workshop-why-triads-are-essential'
	},
	thirdsAndSixths: {
		title: 'Do Your Solos Sound One-Dimensional? These Are the Shapes Every Guitarist Must Know',
		author: 'Tom Kolb',
		publisher: 'Guitar Player',
		url: 'https://www.guitarplayer.com/lessons/do-your-solos-sound-one-dimensional-these-are-the-shapes-every-guitarist-must-know'
	},
	diatonicThirds: {
		title: 'Exploring Ways to Utilize Diatonic Thirds in the Key of G',
		author: 'Joel Hoekstra',
		publisher: 'Guitar World',
		url: 'https://www.guitarworld.com/lessons/exploring-ways-to-utilize-diatonic-thirds-in-the-key-of-g'
	},
	riffhardOctaves: {
		title: 'How to play octaves on the guitar',
		publisher: 'Riffhard',
		url: 'https://www.riffhard.com/how-to-play-octaves-on-the-guitar/'
	},
	tremoloPicking: {
		title: 'How to master the art of tremolo picking',
		author: 'Dre DiMura',
		publisher: 'Guitar World',
		url: 'https://www.guitarworld.com/lessons/techniques/how-to-master-tremolo-picking'
	},
	guitarPicking: {
		title: 'Guitar picking',
		publisher: 'Wikipedia',
		url: 'https://en.wikipedia.org/wiki/Guitar_picking'
	},
	economyPicking: {
		title: 'Economy picking',
		publisher: 'Wikipedia',
		url: 'https://en.wikipedia.org/wiki/Economy_picking'
	},
	stringSkipping: {
		title: 'String skipping on the guitar',
		author: 'Desi Serna',
		publisher: 'Dummies',
		url: 'https://www.dummies.com/article/academics-the-arts/music/instruments/guitar/string-skipping-on-the-guitar-143485'
	},
	arpeggio: { title: 'Arpeggio', publisher: 'Wikipedia', url: 'https://en.wikipedia.org/wiki/Arpeggio' },
	motif: { title: 'Motif (music)', publisher: 'Wikipedia', url: 'https://en.wikipedia.org/wiki/Motif_(music)' },
	phrase: { title: 'Phrase (music)', publisher: 'Wikipedia', url: 'https://en.wikipedia.org/wiki/Phrase_(music)' },
	callAndResponse: {
		title: 'Call and response (music)',
		publisher: 'Wikipedia',
		url: 'https://en.wikipedia.org/wiki/Call_and_response_(music)'
	},
	harmonization: { title: 'Harmonization', publisher: 'Wikipedia', url: 'https://en.wikipedia.org/wiki/Harmonization' },
	diminishedTriad: {
		title: 'Diminished triad',
		publisher: 'Wikipedia',
		url: 'https://en.wikipedia.org/wiki/Diminished_triad'
	},
	augmentedTriad: {
		title: 'Augmented triad',
		publisher: 'Wikipedia',
		url: 'https://en.wikipedia.org/wiki/Augmented_triad'
	},
	suspendedChord: {
		title: 'Suspended chord',
		publisher: 'Wikipedia',
		url: 'https://en.wikipedia.org/wiki/Suspended_chord'
	},
	addedToneChord: {
		title: 'Added tone chord',
		publisher: 'Wikipedia',
		url: 'https://en.wikipedia.org/wiki/Added_tone_chord'
	},
	extendedChord: {
		title: 'Extended chord',
		publisher: 'Wikipedia',
		url: 'https://en.wikipedia.org/wiki/Extended_chord'
	},
	slashChord: { title: 'Slash chord', publisher: 'Wikipedia', url: 'https://en.wikipedia.org/wiki/Slash_chord' },
	earTraining: { title: 'Ear training', publisher: 'Wikipedia', url: 'https://en.wikipedia.org/wiki/Ear_training' },
	relativePitch: {
		title: 'Relative pitch',
		publisher: 'Wikipedia',
		url: 'https://en.wikipedia.org/wiki/Relative_pitch'
	},
	nonchordTone: { title: 'Nonchord tone', publisher: 'Wikipedia', url: 'https://en.wikipedia.org/wiki/Nonchord_tone' },
	fingerstyle: {
		title: 'Fingerstyle guitar',
		publisher: 'Wikipedia',
		url: 'https://en.wikipedia.org/wiki/Fingerstyle_guitar'
	},
	pima: {
		title: 'What is PIMA?',
		author: 'Dan Macy',
		publisher: 'Fender',
		url: 'https://www.fender.com/articles/play/what-is-pima'
	},
	howToFingerpick: {
		title: 'How to fingerpick: our tips for improving fingerstyle guitar',
		publisher: 'Gear4music',
		url: 'https://www.gear4music.com/blog/how-to-fingerpick/'
	},
	fingerstyleTutorial: {
		title: 'Fingerstyle guitar tutorial: a beginner lesson in fingerpicking',
		author: 'Chris Bird',
		publisher: 'Guitar World',
		url: 'https://www.guitarworld.com/lessons/how-to-fingerpick-on-guitar'
	},
	travisPicking: {
		title: 'Learn the Travis picking guitar technique',
		author: 'Ben Nemeroff',
		publisher: 'Fender',
		url: 'https://www.fender.com/articles/techniques/travis-picking-on-guitar'
	},
	stringHarmonic: {
		title: 'String harmonic',
		publisher: 'Wikipedia',
		url: 'https://en.wikipedia.org/wiki/String_harmonic'
	},
	guitarHarmonics: {
		title: 'Guitar/Harmonics',
		publisher: 'Wikibooks',
		url: 'https://en.wikibooks.org/wiki/Guitar/Harmonics'
	},
	violinTechnique: {
		title: 'Violin technique',
		publisher: 'Wikipedia',
		url: 'https://en.wikipedia.org/wiki/Violin_technique'
	},
	harmonicsGuide: {
		title: 'A quick, straightforward guide to playing harmonics',
		publisher: 'Guitar Player',
		url: 'https://www.guitarplayer.com/lessons/a-quick-straightforward-guide-to-playing-harmonics'
	},
	naturalHarmonics: {
		title: 'How to play natural harmonics on the guitar',
		author: 'Desi Serna',
		publisher: 'Dummies',
		url: 'https://www.dummies.com/article/academics-the-arts/music/instruments/guitar/how-to-play-natural-harmonics-on-the-guitar-143490'
	},
	artificialHarmonics: {
		title: 'How to play artificial harmonics on the guitar',
		author: 'Desi Serna',
		publisher: 'Dummies',
		url: 'https://www.dummies.com/article/academics-the-arts/music/instruments/guitar/how-to-play-artificial-harmonics-on-the-guitar-143505'
	},
	pinchHarmonics: {
		title: 'Pinch harmonics made easy: how to get the perfect squeal',
		author: 'Jamie Humphries',
		publisher: 'Guitar World',
		url: 'https://www.guitarworld.com/lessons/techniques/pinch-harmonics'
	},
	readingTab: {
		title: 'How to read guitar tab',
		publisher: 'MusicRadar',
		url: 'https://www.musicradar.com/news/how-to-read-guitar-tab'
	},
	bluesScale: { title: 'Blues scale', publisher: 'Wikipedia', url: 'https://en.wikipedia.org/wiki/Blues_scale' },
	dorianMode: { title: 'Dorian mode', publisher: 'Wikipedia', url: 'https://en.wikipedia.org/wiki/Dorian_mode' },
	mixolydianMode: {
		title: 'Mixolydian mode',
		publisher: 'Wikipedia',
		url: 'https://en.wikipedia.org/wiki/Mixolydian_mode'
	},
	staff: { title: 'Staff (music)', publisher: 'Wikipedia', url: 'https://en.wikipedia.org/wiki/Staff_(music)' },
	circleOfFifths: {
		title: 'Circle of fifths',
		publisher: 'Wikipedia',
		url: 'https://en.wikipedia.org/wiki/Circle_of_fifths'
	},
	scaleDegree: { title: 'Degree (music)', publisher: 'Wikipedia', url: 'https://en.wikipedia.org/wiki/Degree_(music)' },
	tendencyTones: {
		title: 'Strict Four-Voice Composition: Tendency Tones and Functional Harmonic Dissonances',
		publisher: 'Open Music Theory (Wharton and Shaffer), LibreTexts',
		url: 'https://human.libretexts.org/Bookshelves/Music/Music_Theory/Open_Music_Theory_1e_(Wharton_and_Shaffer_Eds)/02%3A_Voice-Leading_and_Model_Composition/2.12%3A_Strict_Four-Voice_Composition_-_Tendency_Tones_and_Functional_Harmonic_Dissonances'
	},
	capo: { title: 'Capo', publisher: 'Wikipedia', url: 'https://en.wikipedia.org/wiki/Capo' },
	usingACapo: {
		title: 'Using a capo',
		publisher: 'JustinGuitar',
		url: 'https://justinguitar.com/guitar-lessons/using-a-capo-bc-163'
	},
	introToHarmony: omt(
		'Introduction to Harmony, Cadences, and Phrase Endings',
		'John Peterson',
		'chapter/intro-to-harmony'
	),
	iiVIOpen: omt('ii–V–I', 'Megan Lavengood', 'chapter/ii-v-i'),
	harmonicFunction: {
		title: 'Function (music)',
		publisher: 'Wikipedia',
		url: 'https://en.wikipedia.org/wiki/Function_(music)'
	},
	cadence: { title: 'Cadence', publisher: 'Wikipedia', url: 'https://en.wikipedia.org/wiki/Cadence' },
	iiVI: {
		title: 'ii–V–I progression',
		publisher: 'Wikipedia',
		url: 'https://en.wikipedia.org/wiki/Ii%E2%80%93V%E2%80%93I_progression'
	},
	modalMixture: omt('Modal Mixture', 'Brian Jarvis', 'chapter/modal-mixture'),
	twelveBarBlues: {
		title: 'Twelve-bar blues',
		publisher: 'Wikipedia',
		url: 'https://en.wikipedia.org/wiki/Twelve-bar_blues'
	},
	turnaround: {
		title: 'Turnaround (music)',
		publisher: 'Wikipedia',
		url: 'https://en.wikipedia.org/wiki/Turnaround_(music)'
	},
	secondaryChord: {
		title: 'Secondary chord',
		publisher: 'Wikipedia',
		url: 'https://en.wikipedia.org/wiki/Secondary_chord'
	},
	modulation: {
		title: 'Modulation (music)',
		publisher: 'Wikipedia',
		url: 'https://en.wikipedia.org/wiki/Modulation_(music)'
	},
	tritoneSubstitution: {
		title: 'Tritone substitution',
		publisher: 'Wikipedia',
		url: 'https://en.wikipedia.org/wiki/Tritone_substitution'
	},
	pedalPoint: { title: 'Pedal point', publisher: 'Wikipedia', url: 'https://en.wikipedia.org/wiki/Pedal_point' },
	drone: { title: 'Drone (music)', publisher: 'Wikipedia', url: 'https://en.wikipedia.org/wiki/Drone_(music)' },
	neoRiemannian: {
		title: 'Neo-Riemannian theory',
		publisher: 'Wikipedia',
		url: 'https://en.wikipedia.org/wiki/Neo-Riemannian_theory'
	},
	warmups: {
		title: '3 Drumline-Inspired Warm-ups',
		publisher: 'Drumeo',
		url: 'https://www.drumeo.com/beat/3-drumline-inspired-warmups/'
	},
	guitarChord: { title: 'Guitar chord', publisher: 'Wikipedia', url: 'https://en.wikipedia.org/wiki/Guitar_chord' },
	seventhChordShapes: {
		title: 'Seventh (7th) chords on guitar',
		author: 'Giancarlo Facoetti',
		publisher: 'FaChords',
		url: 'https://www.fachords.com/seventh-chord-guitar/'
	},
	eShapeDominantSeventh: {
		title: 'E Shape Chords: Dominant 7th',
		author: 'Justin Sandercoe',
		publisher: 'JustinGuitar',
		url: 'https://justinguitar.com/guitar-lessons/e-shape-chords-dominant-7th-4b-003'
	},
	practiceBehavior: {
		title: 'It’s Not How Much; It’s How: Characteristics of Practice Behavior and Retention of Performance Skills',
		author: 'Robert A. Duke, Amy L. Simmons and Carla Davis Cash',
		publisher: 'Journal of Research in Music Education, 2009',
		url: 'https://journals.sagepub.com/doi/10.1177/0022429408328851'
	},
	melodicStructure: {
		title: 'Musical Expertise and Melodic Structure in Memory for Musical Notation',
		author: 'Andrea R. Halpern and Gordon H. Bower',
		publisher: 'The American Journal of Psychology, 1982',
		url: 'https://digitalcommons.bucknell.edu/fac_journ/334'
	},
	practicingPerfection: {
		title: 'Practicing perfection: How concert soloists prepare for performance',
		author: 'Roger Chaffin and Topher Logan',
		publisher: 'Advances in Cognitive Psychology, 2006',
		url: 'https://musiclab.uconn.edu/wp-content/uploads/sites/290/2013/10/ChaffinLogan2006.pdf'
	},
	centralStrategy: {
		title: 'The Central Strategy of Music Practice: A Blow-by-Blow Account',
		author: 'Micah F. Killion and Robert A. Duke',
		publisher: 'Journal of Expertise, 2025',
		url: 'https://journalofexpertise.org/articles/volume8_issue2-3/JoE_8_2-3_Killion_Duke.pdf'
	},
	oneHandToTwo: {
		title: 'Restricted transfer of learning between unimanual and bimanual finger sequences',
		author: 'Atsushi Yokoi, Wenjun Bai and Jörn Diedrichsen',
		publisher: 'Journal of Neurophysiology, 2017',
		url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC5338615/'
	},
	testEnhancedLearning: {
		title: 'Test-Enhanced Learning: Taking Memory Tests Improves Long-Term Retention',
		author: 'Henry L. Roediger III and Jeffrey D. Karpicke',
		publisher: 'Psychological Science, 2006',
		url: 'https://pubmed.ncbi.nlm.nih.gov/16507066/'
	},
	randomOrderPractice: {
		title: 'Memory and metacognition for piano melodies: Illusory advantages of fixed- over random-order practice',
		publisher: 'Memory & Cognition, 2013',
		url: 'https://pubmed.ncbi.nlm.nih.gov/23508339/'
	},
	interleavedClarinet: {
		title:
			'Optimizing Music Learning: Exploring How Blocked and Interleaved Practice Schedules Affect Advanced Performance',
		author: 'Christine E. Carter and Jessica A. Grahn',
		publisher: 'Frontiers in Psychology, 2016',
		url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC4989027/'
	},
	distributedPractice: {
		title: 'Distributed Practice and Procedural Memory Consolidation in Musicians’ Skill Learning',
		author: 'Amy L. Simmons',
		publisher: 'Journal of Research in Music Education, 2012',
		url: 'https://journals.sagepub.com/doi/10.1177/0022429411424798'
	},
	overnightMemory: {
		title: 'Memory stabilization and enhancement following music practice',
		author: 'Sarah E. Allen',
		publisher: 'Psychology of Music, 2013',
		url: 'https://journals.sagepub.com/doi/abs/10.1177/0305735612463947'
	},
	overnightMemoryReport: {
		title: 'Musicians who learn a new melody demonstrate enhanced skill after a night’s sleep',
		publisher: 'SMU Research, 2013',
		url: 'https://blog.smu.edu/research/2013/04/10/musicians-who-learn-a-new-melody-demonstrate-enhanced-skill-after-a-nights-sleep/'
	},
	auditoryLearning: {
		title: 'Auditory and motor imagery modulate learning in music performance',
		author: 'Rachel M. Brown and Caroline Palmer',
		publisher: 'Frontiers in Human Neuroscience, 2013',
		url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC3696840/'
	},
	chainingSequences: {
		title: 'Forward Chaining, Backward Chaining and Whole Task Practice in Motor Sequence Learning',
		author: 'Carolin Schneider',
		publisher: 'Bachelor’s thesis, University of Twente, 2021',
		url: 'https://essay.utwente.nl/fileshare/file/87692/Schneider_BA_BMS.pdf'
	}
} satisfies Record<string, Source>;
