// Text and card animations. Everything is skipped when the user prefers reduced motion.

export const reducedMotion = window.matchMedia( "(prefers-reduced-motion: reduce)" ).matches;

const wait = ( ms ) => new Promise( resolve => setTimeout( resolve, ms ) );

// Calls callback( element, index ) the first time each element is seen. Elements seen at once get increasing indices
function onceVisible( callback, options ) {
    const observer = new IntersectionObserver( ( entries ) => {
        entries.filter( e => e.isIntersecting ).forEach( ( e, i ) => {
            observer.unobserve( e.target );
            callback( e.target, i );
        } );
    }, options );
    return observer;
}

// Resolves the text from random characters, left to right
export function decodeText( element, duration = 900 ) {
    if( reducedMotion ) return;

    const text = element.textContent;
    const noise = "!<>-_/[]{}=+*^?#%&@01";
    const start = performance.now();

    const step = ( now ) => {
        const solved = Math.max( 0, ( now - start ) / duration ) * text.length;
        element.textContent = [ ...text ].map( ( c, i ) => i < solved || c === " " ? c : noise[ Math.floor( Math.random() * noise.length ) ] ).join( "" );
        if( solved < text.length ) requestAnimationFrame( step );
    };
    requestAnimationFrame( step );
}

// Types and deletes the phrases in a loop. The first one is already in the element
export async function rotateText( element, phrases ) {
    if( reducedMotion ) return;

    for( let i = 0; ; i = ( i + 1 ) % phrases.length ) {
        const current = phrases[ i ];
        const next = phrases[ ( i + 1 ) % phrases.length ];
        await wait( 3500 );
        for( let n = current.length - 1; n >= 0; n-- ) {
            element.textContent = current.slice( 0, n );
            await wait( 28 );
        }
        await wait( 250 );
        for( let n = 1; n <= next.length; n++ ) {
            element.textContent = next.slice( 0, n );
            await wait( 45 + Math.random() * 50 );
        }
    }
}

// Section titles are typed and rows slide in when they are reached
export function revealSections( root ) {
    if( reducedMotion ) return;

    const titles = onceVisible( async ( title ) => {
        const text = title.textContent;
        const typed = document.createElement( "span" );
        const rest = document.createElement( "span" );
        typed.className = "typing";
        rest.style.opacity = 0;
        title.replaceChildren( typed, rest );
        for( let n = 0; n <= text.length; n++ ) {
            typed.textContent = text.slice( 0, n );
            rest.textContent = text.slice( n );
            title.classList.remove( "motion-hidden" );
            await wait( 55 );
        }
        await wait( 900 );
        title.textContent = text;
    } );

    const rows = onceVisible( ( row, i ) => {
        row.style.animationDelay = `${ i * 80 }ms`;
        row.classList.replace( "motion-hidden", "motion-enter" );
    } );

    for( const [ selector, observer ] of [ [ ".section-title", titles ], [ ".info-row", rows ] ] ) {
        root.querySelectorAll( selector ).forEach( ( el ) => {
            el.classList.add( "motion-hidden" );
            observer.observe( el );
        } );
    }
}

// Draws the preview with big pixels first and sharpens it in steps
async function sharpenPreview( card, delay ) {
    const media = card.querySelector( ".project-media" );
    const image = media.querySelector( "img" );

    const canvas = document.createElement( "canvas" );
    const ctx = canvas.getContext( "2d" );
    media.querySelector( "canvas" )?.remove();
    image.after( canvas );

    const draw = ( width ) => {
        canvas.width = width;
        canvas.height = Math.round( width * 9 / 16 );
        ctx.drawImage( image, 0, 0, canvas.width, canvas.height );
    };

    try {
        const delayed = wait( delay );
        await image.decode();
        draw( 8 );
        await delayed;
        for( const width of [ 8, 16, 32, 64, 128 ] ) {
            draw( width );
            await wait( 90 );
        }
    } catch {
        // The preview could not be loaded, there is nothing to sharpen
    }
    canvas.remove();
}

const cards = reducedMotion ? null : onceVisible( ( card, i ) => {
    const delay = i * 70;
    card.style.animationDelay = `${ delay }ms`;
    card.classList.replace( "motion-hidden", "motion-enter" );
    sharpenPreview( card, delay + 150 );
} );

// Cards enter in cascade. Call it again to replay it
export function revealCards( list ) {
    if( reducedMotion ) return;

    list.querySelectorAll( ".project-card" ).forEach( ( card ) => {
        card.classList.remove( "motion-enter" );
        card.classList.add( "motion-hidden" );
        cards.unobserve( card );
        cards.observe( card );
    } );
}

// Leans the card towards the mouse
export function tiltCard( card ) {
    if( reducedMotion || !window.matchMedia( "(hover: hover) and (pointer: fine)" ).matches ) return;

    const MAX = 5; // Degrees

    card.addEventListener( "pointermove", ( e ) => {
        const rect = card.getBoundingClientRect();
        const x = ( e.clientX - rect.left ) / rect.width - 0.5;
        const y = ( e.clientY - rect.top ) / rect.height - 0.5;
        card.style.setProperty( "--tilt-x", `${ -y * 2 * MAX }deg` );
        card.style.setProperty( "--tilt-y", `${ x * 2 * MAX }deg` );
    } );

    card.addEventListener( "pointerleave", () => {
        card.style.removeProperty( "--tilt-x" );
        card.style.removeProperty( "--tilt-y" );
    } );
}
