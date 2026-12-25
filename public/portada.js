// Pantalla de carga: cinco segundos con una frase de moda. Cada frase lleva su traducción, quién la dice y el original en inglés.
const FRASES = [
  ["¿Flores? ¿En primavera? Qué innovador.", "Miranda Priestly, El diablo viste de Prada", "Florals? For spring? Groundbreaking."],
  ["Eso es todo.", "Miranda Priestly, El diablo viste de Prada", "That's all."],
  ["Todo el mundo quiere ser como nosotras.", "Miranda Priestly, El diablo viste de Prada", "Everybody wants to be us."],
  ["Los detalles de tu incompetencia no me interesan.", "Miranda Priestly, El diablo viste de Prada", "Details of your incompetence do not interest me."],
  ["¡Preparaos para la batalla!", "Nigel, El diablo viste de Prada", "Gird your loins!"],
  ["¿Me puede deletrear «Gabbana»?", "Andy Sachs, El diablo viste de Prada", "Can you please spell 'Gabbana'?"],
  ["Vendiste tu alma al diablo cuando te pusiste tus primeros Jimmy Choo. Yo lo vi.", "Emily, El diablo viste de Prada", "You sold your soul to the devil when you put on your first pair of Jimmy Choo's, I saw it."],
  ["Me gusta tener el dinero donde pueda verlo: colgado en mi armario.", "Carrie Bradshaw, Sexo en Nueva York", "I like my money right where I can see it: hanging in my closet."],
  ["Ir de compras es mi cardio.", "Carrie Bradshaw, Sexo en Nueva York", "Shopping is my cardio."],
  ["A veces me compraba el Vogue en vez de la cena.", "Carrie Bradshaw, Sexo en Nueva York", "Sometimes I would buy Vogue instead of dinner."],
  ["Nunca seré la mujer del pelo perfecto que puede vestir de blanco sin mancharse.", "Carrie Bradshaw, Sexo en Nueva York", "I will never be the woman with the perfect hair, who can wear white and not spill on it."],
  ["¿Me he gastado 40.000 dólares en zapatos y no tengo dónde vivir?", "Carrie Bradshaw, Sexo en Nueva York", "I've spent $40,000 on shoes and I have no place to live?!"],
  ["Las mujeres vienen a Nueva York por dos cosas: las marcas y el amor.", "Carrie Bradshaw, Sexo en Nueva York, la película", "Women come to New York for two Ls: labels and love."],
  ["Tú solo consígueme un armario muy grande.", "Carrie Bradshaw, Sexo en Nueva York, la película", "Just get me a really big closet."],
  ["Ya ves lo exigente que soy con mis zapatos, y solo van en los pies.", "Cher Horowitz, Clueless", "You see how picky I am about my shoes and they only go on my feet."],
  ["¿Prefieres «víctima de la moda» o «con dificultades para combinar»?", "Cher Horowitz, Clueless", "Do you prefer 'fashion victim' or 'ensemble-y challenged'?"],
  ["Lo que más emociona a Cher en la vida es un cambio de imagen.", "Dionne, Clueless", "Cher's main thrill in life is a makeover."],
  ["Quien dijo que el naranja era el nuevo rosa estaba muy mal de la cabeza.", "Elle Woods, Una rubia muy legal", "Whoever said orange was the new pink was seriously disturbed."],
  ["Los miércoles vestimos de rosa.", "Karen Smith, Chicas malas", "On Wednesdays, we wear pink."],
  ["¡Sin capas!", "Edna Moda, Los Increíbles", "No capes!"],
  ["Nunca miro atrás, querida. ¡Distrae del ahora!", "Edna Moda, Los Increíbles", "I never look back, darling. It distracts from the now!"],
  ["Las medias no son pantalones.", "Blair Waldorf, Gossip Girl", "Tights are not pants."],
  ["La moda es el arte más poderoso que existe.", "Blair Waldorf, Gossip Girl", "Fashion is the most powerful art there is."],
  ["Deja lo que estés haciendo. Tenemos que ir de compras.", "Blair Waldorf, Gossip Girl", "Stop whatever you're doing. We need to shop."],
  ["Si eres lo que llevas, más vale que te vistas del papel que quieres.", "Gossip Girl", "If you are what you wear, you better dress the part you want."],
  ["El rosa es mi color.", "Shelby, Magnolias de acero", "Pink is my signature color."],
  ["Lo único que nos separa de los animales es saber llevar complementos.", "Clairee, Magnolias de acero", "The only thing that separates us from the animals is our ability to accessorize."],
  ["Desterrad el negro, quemad el azul y enterrad el beis. Desde ahora, chicas, ¡pensad en rosa!", "Maggie Prescott, Una cara con ángel", "Banish the black, burn the blue, and bury the beige. From now on, girls, think pink!"],
  ["Seré principiante en algunas cosas, pero en compras soy cinturón negro.", "Phyllis Nefler, Troop Beverly Hills", "I may be a beginner at some things, but I've got a black belt in shopping."],
  ["Las únicas baguettes que me interesan son las de diamantes.", "Sylvie, Emily en París", "The only baguettes I'm interested in are diamonds."],
  ["La moda es un negocio sucio.", "Luc, Emily en París", "Fashion is a dirty business."],
  ["Nunca se tienen suficientes sombreros, guantes y zapatos.", "Patsy Stone, Absolutely Fabulous", "You can never have enough hats, gloves and shoes."],
  ["Estoy deslumbrante. Lo de resultar familiar, no lo sé.", "Cruella, Cruella", "I look stunning, I don't know about familiar."],
  ["La moda es arquitectura: es una cuestión de proporciones.", "Coco Chanel", "Fashion is architecture: it is a matter of proportions."],
  ["Las modas pasan, el estilo es eterno.", "Yves Saint Laurent", "Fashions fade, style is eternal."],
  ["Ojalá hubiera inventado los vaqueros.", "Yves Saint Laurent", "I wish I had invented blue jeans."],
  ["Nunca hay que confundir la elegancia con el esnobismo.", "Yves Saint Laurent", "We must never confuse elegance with snobbery."],
  ["La elegancia es eliminación.", "Cristóbal Balenciaga", "Elegance is elimination."],
  ["La moda debería ser una forma de evasión, no una forma de encierro.", "Alexander McQueen", "Fashion should be a form of escapism, and not a form of imprisonment."],
  ["Compra menos. Elige bien. Haz que dure.", "Vivienne Westwood", "Buy less. Choose well. Make it last."],
  ["La moda es un lenguaje instantáneo.", "Miuccia Prada", "Fashion is instant language."],
  ["La mujer con estilo lleva la ropa. La ropa no la lleva a ella.", "Mary Quant", "The fashionable woman wears clothes. The clothes don't wear her."],
  ["En tiempos difíciles, la moda siempre es extravagante.", "Elsa Schiaparelli", "In difficult times fashion is always outrageous."],
  ["Con un vestidito negro nunca vas ni demasiado ni demasiado poco arreglada.", "Karl Lagerfeld", "One is never overdressed or underdressed with a Little Black Dress."],
  ["En caso de duda, viste de rojo.", "Bill Blass", "When in doubt, wear red."],
  ["El negro es modesto y arrogante a la vez.", "Yohji Yamamoto", "Black is modest and arrogant at the same time."],
  ["La ropa no significa nada hasta que alguien vive en ella.", "Marc Jacobs", "Clothes mean nothing until someone lives in them."],
  ["Vestir bien es una forma de buena educación.", "Tom Ford", "Dressing well is a form of good manners."],
  ["Yo hago ropa, las mujeres hacen la moda.", "Azzedine Alaïa", "I make clothes, women make fashion."],
  ["Para que algo sea bello no tiene por qué ser bonito.", "Rei Kawakubo", "For something to be beautiful it doesn't have to be pretty."]
];
(() => {
  if (typeof document === 'undefined') { module.exports = FRASES; return; }
  const s = document.getElementById('splash'); if (!s) return;
  // Si la app se recarga sola para actualizarse, no se repite la portada
  try { if (sessionStorage.getItem('outfitster-directo')) { sessionStorage.removeItem('outfitster-directo'); s.remove(); return; } } catch {}
  let n = Math.floor(Math.random() * FRASES.length);
  // De 7 en 7 se recorren las 50 antes de repetir ninguna
  try { const p = parseInt(localStorage.getItem('outfitster-frase'), 10); if (p >= 0) n = (p + 7) % FRASES.length; localStorage.setItem('outfitster-frase', n); } catch {}
  s.querySelector('blockquote').textContent = '«' + FRASES[n][0].replace(/«/g, '“').replace(/»/g, '”') + '»';
  s.querySelector('figcaption').textContent = FRASES[n][1];
  const out = () => { s.classList.add('out'); setTimeout(() => s.remove(), 350); };
  const t = setTimeout(out, 5000);
  s.addEventListener('click', () => { clearTimeout(t); out(); }, { once: true });
})();
