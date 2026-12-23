// 3D shapes drawn with characters. The scene is raymarched with one pixel per character,
// and a second pass replaces each pixel with the glyph that matches its brightness.

const GLYPHS = " .,:;-~=+*?x%#@";
const GLYPH_SIZE = [ 5, 9 ]; // CSS pixels
const SHAPES = 3;
const SHAPE_TIME = 9; // Seconds before changing shape
const FPS = 30;

const VERTEX = `#version 300 es
void main() {
    vec2 p = vec2( gl_VertexID & 1, gl_VertexID >> 1 ) * 4.0 - 1.0;
    gl_Position = vec4( p, 0.0, 1.0 );
}`;

const SCENE = `#version 300 es
precision highp float;
uniform vec2 uGrid;
uniform vec2 uCell;
uniform vec2 uRotation;
uniform float uTime;
uniform vec3 uWeights; // torus, cube, gamepad
out vec4 color;

mat2 rot( float a ) { float c = cos( a ), s = sin( a ); return mat2( c, -s, s, c ); }

float box( vec3 p, vec3 b, float r ) {
    vec3 q = abs( p ) - b + r;
    return length( max( q, 0.0 ) ) + min( max( q.x, max( q.y, q.z ) ), 0.0 ) - r;
}

float capsule( vec3 p, vec3 a, vec3 b, float r ) {
    vec3 pa = p - a, ba = b - a;
    return length( pa - ba * clamp( dot( pa, ba ) / dot( ba, ba ), 0.0, 1.0 ) ) - r;
}

float cylinder( vec3 p, float r, float h ) {
    vec2 d = vec2( length( p.xy ) - r, abs( p.z ) - h );
    return min( max( d.x, d.y ), 0.0 ) + length( max( d, 0.0 ) );
}

float smin( float a, float b, float k ) {
    float h = max( k - abs( a - b ), 0.0 ) / k;
    return min( a, b ) - h * h * k * 0.25;
}

float torus( vec3 p ) {
    p.yz *= rot( 0.9 );
    return length( vec2( length( p.xz ) - 0.85, p.y ) ) - 0.36;
}

// Cube frame with a sphere inside
float cube( vec3 p ) {
    p.yz *= rot( 0.5 );
    float d = box( p, vec3( 0.85 ), 0.08 );
    d = max( d, -box( p, vec3( 0.58, 0.58, 2.0 ), 0.05 ) );
    d = max( d, -box( p, vec3( 0.58, 2.0, 0.58 ), 0.05 ) );
    d = max( d, -box( p, vec3( 2.0, 0.58, 0.58 ), 0.05 ) );
    return min( d, length( p ) - 0.42 );
}

// Sticks, D-pad and buttons
float gamepadControls( vec3 p ) {
    float d = cylinder( vec3( abs( p.x ), p.yz ) - vec3( 0.36, -0.14, 0.24 ), 0.18, 0.14 );
    vec3 l = p - vec3( -0.8, 0.24, 0.2 );
    d = min( d, min( box( l, vec3( 0.25, 0.085, 0.1 ), 0.02 ), box( l, vec3( 0.085, 0.25, 0.1 ), 0.02 ) ) );
    vec3 r = p - vec3( 0.8, 0.24, 0.2 );
    r.xy = abs( r.xy );
    if( r.y > r.x ) r.xy = r.yx;
    return min( d, cylinder( r - vec3( 0.18, 0.0, 0.0 ), 0.09, 0.1 ) );
}

float gamepad( vec3 p ) {
    vec3 q = vec3( abs( p.x ), p.yz );
    float d = box( p - vec3( 0.0, 0.12, 0.0 ), vec3( 1.1, 0.46, 0.2 ), 0.19 );
    d = smin( d, capsule( q, vec3( 0.95, 0.05, 0.0 ), vec3( 1.2, -0.68, -0.08 ), 0.28 ), 0.2 );
    d = max( d, -cylinder( q - vec3( 0.36, -0.14, 0.25 ), 0.26, 0.12 ) );
    return min( d, gamepadControls( p ) );
}

float map( vec3 p ) {
    float d = 0.0;
    if( uWeights.x > 0.0 ) d += uWeights.x * torus( p );
    if( uWeights.y > 0.0 ) d += uWeights.y * cube( p );
    if( uWeights.z > 0.0 ) d += uWeights.z * gamepad( p );
    return d;
}

void main() {
    vec2 size = uGrid * uCell;
    vec2 uv = ( gl_FragCoord.xy * uCell * 2.0 - size ) / min( size.x, size.y );

    // The gamepad swings instead of spinning, so its front is always visible
    float yaw = mix( uTime * 0.7 + uRotation.x, sin( uTime * 0.8 ) * 0.45 + uRotation.x * 0.4, uWeights.z );
    float pitch = mix( sin( uTime * 0.5 ) * 0.3 + uRotation.y, 0.2 + uRotation.y * 0.4, uWeights.z );
    vec3 ro = vec3( 0.0, 0.0, 4.6 );
    vec3 rd = normalize( vec3( uv, -3.0 ) );
    vec3 light = normalize( vec3( -0.5, 0.8, 0.9 ) );
    #define TURN( v ) v.yz *= rot( pitch ); v.xz *= rot( yaw );
    TURN( ro ) TURN( rd ) TURN( light )

    color = vec4( 0.0 );
    float t = 2.6;
    for( int i = 0; i < 72; i++ ) {
        vec3 p = ro + rd * t;
        float d = map( p );
        if( d < 0.004 ) {
            vec2 e = vec2( 0.004, -0.004 );
            vec3 n = normalize( e.xyy * map( p + e.xyy ) + e.yyx * map( p + e.yyx ) + e.yxy * map( p + e.yxy ) + e.xxx * map( p + e.xxx ) );
            float diffuse = max( dot( n, light ), 0.0 );
            float rim = pow( 1.0 - max( dot( n, -rd ), 0.0 ), 3.0 );
            float specular = pow( max( dot( reflect( rd, n ), light ), 0.0 ), 24.0 );
            float value = 0.12 + diffuse * 0.68 + rim * 0.2 + specular * 0.3;
            // Darker body, so the controls stand out
            float control = gamepadControls( p ) < 0.01 ? 0.45 + value * 0.6 : value * 0.8;
            color = vec4( clamp( mix( value, control, uWeights.z ), 0.0, 1.0 ) );
            return;
        }
        t += d * 0.85;
        if( t > 7.0 ) return;
    }
}`;

const TEXT = `#version 300 es
precision highp float;
uniform sampler2D uScene;
uniform sampler2D uAtlas;
uniform vec2 uCellPixels;
uniform float uGlyphs;
uniform vec3 uColor;
out vec4 color;
void main() {
    vec2 cell = floor( gl_FragCoord.xy / uCellPixels );
    vec2 local = fract( gl_FragCoord.xy / uCellPixels );
    float light = texelFetch( uScene, ivec2( cell ), 0 ).r;
    float glyph = floor( light * ( uGlyphs - 1.0 ) + 0.5 );
    float a = texture( uAtlas, vec2( ( glyph + local.x ) / uGlyphs, 1.0 - local.y ) ).a;
    a *= 0.45 + 0.55 * light;
    color = vec4( uColor * a, a );
}`;

export function createAsciiScene( canvas, { reducedMotion = false } = {} ) {

    const gl = canvas.getContext( "webgl2", { antialias: false, depth: false, premultipliedAlpha: true, powerPreference: "low-power" } );
    if( !gl ) {
        canvas.remove();
        return;
    }

    let programs, sceneTexture, framebuffer, atlas;
    let cols = 0, rows = 0, cell = [ 0, 0 ];
    let color = [ 0, 0, 0 ];

    const makeProgram = ( fragment ) => {
        const program = gl.createProgram();
        for( const [ type, source ] of [ [ gl.VERTEX_SHADER, VERTEX ], [ gl.FRAGMENT_SHADER, fragment ] ] ) {
            const shader = gl.createShader( type );
            gl.shaderSource( shader, source );
            gl.compileShader( shader );
            gl.attachShader( program, shader );
        }
        gl.linkProgram( program );
        if( !gl.getProgramParameter( program, gl.LINK_STATUS ) && !gl.isContextLost() ) {
            throw new Error( gl.getAttachedShaders( program ).map( s => gl.getShaderInfoLog( s ) ).join( "\n" ) );
        }
        return { program, uniform: ( name ) => gl.getUniformLocation( program, name ) };
    };

    const makeTexture = ( filter ) => {
        const texture = gl.createTexture();
        gl.bindTexture( gl.TEXTURE_2D, texture );
        gl.texParameteri( gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, filter );
        gl.texParameteri( gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, filter );
        gl.texParameteri( gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE );
        gl.texParameteri( gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE );
        return texture;
    };

    const setup = () => {
        programs = { scene: makeProgram( SCENE ), text: makeProgram( TEXT ) };
        sceneTexture = makeTexture( gl.NEAREST );
        atlas = makeTexture( gl.NEAREST );
        framebuffer = gl.createFramebuffer();
        gl.bindVertexArray( gl.createVertexArray() );
        resize();
    };

    const drawAtlas = () => {
        const source = document.createElement( "canvas" );
        source.width = cell[ 0 ] * GLYPHS.length;
        source.height = cell[ 1 ];
        const ctx = source.getContext( "2d" );
        ctx.font = `bold ${ cell[ 1 ] * 0.92 }px ${ getComputedStyle( canvas ).fontFamily }`;
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        [ ...GLYPHS ].forEach( ( glyph, i ) => ctx.fillText( glyph, ( i + 0.5 ) * cell[ 0 ], cell[ 1 ] * 0.52 ) );
        gl.bindTexture( gl.TEXTURE_2D, atlas );
        gl.texImage2D( gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, source );
    };

    const resize = () => {
        const dpr = Math.min( window.devicePixelRatio || 1, 2 );
        cell = GLYPH_SIZE.map( s => Math.round( s * dpr ) );
        canvas.width = Math.min( 2048, Math.max( 1, Math.round( canvas.clientWidth * dpr ) ) );
        canvas.height = Math.min( 2048, Math.max( 1, Math.round( canvas.clientHeight * dpr ) ) );
        cols = Math.ceil( canvas.width / cell[ 0 ] );
        rows = Math.ceil( canvas.height / cell[ 1 ] );
        gl.bindTexture( gl.TEXTURE_2D, sceneTexture );
        gl.texImage2D( gl.TEXTURE_2D, 0, gl.RGBA8, cols, rows, 0, gl.RGBA, gl.UNSIGNED_BYTE, null );
        gl.bindFramebuffer( gl.FRAMEBUFFER, framebuffer );
        gl.framebufferTexture2D( gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, sceneTexture, 0 );
        drawAtlas();
    };

    // Resolves any CSS color format to RGB
    const updateColor = () => {
        const ctx = document.createElement( "canvas" ).getContext( "2d" );
        ctx.fillStyle = getComputedStyle( canvas ).color;
        ctx.fillRect( 0, 0, 1, 1 );
        color = [ ...ctx.getImageData( 0, 0, 1, 1 ).data ].slice( 0, 3 ).map( v => v / 255 );
    };

    let time = 0, shape = 0, previous = 0, morph = 1, shapeTime = 0;
    const pointer = [ 0, 0 ], rotation = [ 0, 0 ];

    const render = () => {
        const { scene, text } = programs;
        const k = morph * morph * ( 3 - 2 * morph );
        const weights = [ 0, 0, 0 ];
        weights[ previous ] += 1 - k;
        weights[ shape ] += k;

        gl.bindFramebuffer( gl.FRAMEBUFFER, framebuffer );
        gl.viewport( 0, 0, cols, rows );
        gl.useProgram( scene.program );
        gl.uniform2f( scene.uniform( "uGrid" ), canvas.width / cell[ 0 ], canvas.height / cell[ 1 ] );
        gl.uniform2f( scene.uniform( "uCell" ), ...cell );
        gl.uniform2f( scene.uniform( "uRotation" ), ...rotation );
        gl.uniform1f( scene.uniform( "uTime" ), time );
        gl.uniform3f( scene.uniform( "uWeights" ), ...weights );
        gl.drawArrays( gl.TRIANGLES, 0, 3 );

        gl.bindFramebuffer( gl.FRAMEBUFFER, null );
        gl.viewport( 0, 0, canvas.width, canvas.height );
        gl.useProgram( text.program );
        gl.activeTexture( gl.TEXTURE1 );
        gl.bindTexture( gl.TEXTURE_2D, atlas );
        gl.activeTexture( gl.TEXTURE0 );
        gl.bindTexture( gl.TEXTURE_2D, sceneTexture );
        gl.uniform1i( text.uniform( "uScene" ), 0 );
        gl.uniform1i( text.uniform( "uAtlas" ), 1 );
        gl.uniform2f( text.uniform( "uCellPixels" ), ...cell );
        gl.uniform1f( text.uniform( "uGlyphs" ), GLYPHS.length );
        gl.uniform3f( text.uniform( "uColor" ), ...color );
        gl.drawArrays( gl.TRIANGLES, 0, 3 );
    };

    let frame = 0, last = 0;

    const loop = ( now ) => {
        frame = requestAnimationFrame( loop );
        const elapsed = ( now - last ) / 1000;
        if( elapsed < 1 / FPS - 0.004 ) return;
        last = now;

        const dt = Math.min( elapsed, 0.1 );
        time += dt;
        shapeTime += dt;
        morph = Math.min( 1, morph + dt / 0.8 );
        for( const i of [ 0, 1 ] ) rotation[ i ] += ( pointer[ i ] - rotation[ i ] ) * Math.min( 1, dt * 5 );
        if( shapeTime > SHAPE_TIME ) nextShape();
        render();
    };

    const nextShape = () => {
        if( morph < 1 ) return;
        previous = shape;
        shape = ( shape + 1 ) % SHAPES;
        shapeTime = 0;
        morph = reducedMotion ? 1 : 0;
        if( reducedMotion ) render();
    };

    const stop = () => {
        cancelAnimationFrame( frame );
        frame = 0;
    };

    let visible = false;
    const update = () => {
        stop();
        if( gl.isContextLost() ) return;
        if( reducedMotion ) render();
        else if( visible ) frame = requestAnimationFrame( loop );
    };

    updateColor();
    setup();

    // Only animate while it can be seen
    new IntersectionObserver( ( entries ) => {
        visible = entries.at( -1 ).isIntersecting;
        update();
    } ).observe( canvas );

    // Resizing clears the canvas, so draw right after it
    new ResizeObserver( () => {
        if( gl.isContextLost() ) return;
        resize();
        render();
    } ).observe( canvas );

    document.fonts.ready.then( () => {
        if( gl.isContextLost() ) return;
        drawAtlas();
        render();
    } );

    canvas.addEventListener( "click", nextShape );
    canvas.addEventListener( "webglcontextlost", ( e ) => {
        e.preventDefault();
        stop();
    } );
    canvas.addEventListener( "webglcontextrestored", () => {
        setup();
        update();
    } );

    if( !reducedMotion ) {
        window.addEventListener( "pointermove", ( e ) => {
            if( e.pointerType === "touch" ) return;
            const rect = canvas.getBoundingClientRect();
            const follow = ( v, size ) => Math.max( -1, Math.min( 1, v / size ) );
            pointer[ 0 ] = follow( e.clientX - ( rect.left + rect.width / 2 ), window.innerWidth / 2 ) * 0.9;
            pointer[ 1 ] = follow( e.clientY - ( rect.top + rect.height / 2 ), window.innerHeight / 2 ) * 0.6;
        }, { passive: true } );
    }

    return { updateColor: () => {
        updateColor();
        if( !gl.isContextLost() ) render();
    } };
}
