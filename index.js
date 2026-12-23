import { LX } from 'lexgui';
import 'lexgui/extensions/CodeEditor.js';
import { createAsciiScene } from './ascii.js';
import { decodeText, reducedMotion, revealCards, revealSections, rotateText, tiltCard } from './motion.js';

window.LX = LX;

function requestFile( url, dataType, nocache ) {
    return new Promise( (resolve, reject) => {
        dataType = dataType ?? "arraybuffer";
        const mimeType = dataType === "arraybuffer" ? "application/octet-stream" : undefined;
        var xhr = new XMLHttpRequest();
        xhr.open( 'GET', url, true );
        xhr.responseType = dataType;
        if( mimeType )
            xhr.overrideMimeType( mimeType );
        if( nocache )
            xhr.setRequestHeader('Cache-Control', 'no-cache');
        xhr.onload = function(load)
        {
            var response = this.response;
            if( this.status != 200)
            {
                var err = "Error " + this.status;
                reject(err);
                return;
            }
            resolve( response );
        };
        xhr.onerror = function(err) {
            reject(err);
        };
        xhr.send();
        return xhr;
    });
};

// LX.init loads "lucide@latest", pin it so new Lucide releases can't break the icons
const LUCIDE_VERSION = "1.95.0";
const loadScriptSync = LX.loadScriptSync;
LX.loadScriptSync = ( url, ...args ) => loadScriptSync.call( LX, url.replace( "lucide@latest", `lucide@${ LUCIDE_VERSION }` ), ...args );

const area = await LX.init( { layoutMode: "document", rootClass: "wrapper" } );
const starterMode = LX.getMode();
const projects = JSON.parse( await requestFile( "data/projects.json", "text" ) );

// Menubar
{
    const menubar = area.addMenubar( [] );

    menubar.addButtons( [
        {
            title: "Switch Mode",
            icon: starterMode == "dark" ? "Moon" : "Sun",
            swap: starterMode == "dark" ? "Sun" : "Moon",
            callback:  (value, event) => { LX.switchMode() }
        },
        {
            title: "Switch Spacing",
            icon: "AlignVerticalSpaceAround",
            callback:  (value, event) => { LX.switchSpacing() }
        }
    ], { float: "center" });
}

// Header
{
    const header = LX.makeContainer( [ null, "auto" ], "header-area border-t-color", "", area );

    const headerLeft = LX.makeContainer( [ null, "auto" ], "flex flex-col gap-2", `
        <p class="text-secondary-foreground"><span class="sr-only">Software engineer.</span><span class="header-role typing" aria-hidden="true">Software engineer.</span></p>
        <p class="header-name text-4xl font-bold">Alex Rodríguez</p>
        <p class="leading-normal text-secondary-foreground" style="max-width:48rem">Creating graphics for Cupra as a software engineer at EDAG. Previously, 8+ years as a research and development
        engineer at Pompeu Fabra University, also teaching Computer Graphics and Game Development. Passionate about videogames, graphics and web front-end :)</p>
    `, header );

    const canvas = LX.makeElement( "canvas", "header-canvas", "", header );
    canvas.ariaHidden = "true";

    LX.makeContainer( [ null, "auto" ], "header-contact", `
        <div class="flex flex-col gap-1 text-foreground">
            <span>alexroco.30@gmail.com</span>
            <span>+34 634707943</span>
            <span>08150, Barcelona</span>
        </div>
        <div class="flex flex-col gap-1 text-muted-foreground">
            <a class="decoration-none hover:text-underline" href="https://jxarco.itch.io/">jxarco.itch.io</a>
            <a class="decoration-none hover:text-underline" href="https://www.youtube.com/watch?v=FcAQGF1KXts">youtube.com/coding-reel</a>
            <div class="header-socials flex flex-row gap-2 mt-2">
                <a class="decoration-none hover:text-foreground" title="Github" href="https://github.com/jxarco/"><span style="font-size:1.5rem" class="devicon-github-plain cursor-pointer"></span></a>
                <a class="decoration-none hover:text-foreground" title="LinkedIn" href="https://www.linkedin.com/in/alejandro-roco/"><span style="font-size:1.5rem" class="devicon-linkedin-plain cursor-pointer"></span></a>
            </div>
        </div>`, header );

    const cvDownloadButton = LX.makeContainer( [ "128px", "auto" ], "flex mt-2 p-4 cursor-pointer hover:bg-secondary border-color text-center justify-center", `
        <div class="flex flex-row gap-3 items-center">${ LX.makeIcon( "FilePdf", { svgClass: "xl text-foreground" } ).innerHTML }<span class="text-foreground">CV</span></div>
    `, headerLeft );

    cvDownloadButton.addEventListener( "click", ( e ) => {
        window.open( "data/CV_ARodriguez_2026.pdf", "_blank" );
    } );

    decodeText( headerLeft.querySelector( ".header-name" ) );
    rotateText( headerLeft.querySelector( ".header-role" ), [ "Software engineer.", "Graphics programmer.", "Game developer." ] );

    // The header is still usable without the 3D scene
    try {
        const scene = createAsciiScene( canvas, { reducedMotion } );
        LX.addSignal( "@on_new_color_scheme", () => scene?.updateColor() );
    } catch( err ) {
        console.error( err );
        canvas.remove();
    }
}

// Skills
{
    const languages = [
        [ "Spanish", "Native" ],
        [ "Catalan", "Native" ],
        [ "English", "Professional Proficiency" ]
    ];

    // Each group is a row: [ name, devicon class ]
    const hardSkills = {
        "Programming": [
            [ "C++", "cplusplus-plain" ],
            [ "C", "c-plain" ],
            [ "JavaScript", "javascript-plain" ],
            [ "TypeScript", "typescript-plain" ],
            [ "Python", "python-plain" ],
            [ "LUA", "lua-plain" ],
            [ "WebGL - WebGPU", "webgpu-plain" ],
            [ "OpenGL - Dx11", "opengl-plain" ],
            [ "Three.JS", "threejs-original" ]
        ],
        "Game Engines": [
            [ "Unreal Engine", "unrealengine-plain" ],
            [ "Godot - GDScript", "godot-plain" ]
        ],
        "Web": [
            [ "HTML5 - CSS", "html5-plain" ],
            [ "Appwrite - Firebase", "appwrite-plain" ],
            [ "Cloudflare Workers", "cloudflareworkers-plain" ]
        ],
        "Tools": [
            [ "Visual Studio", "visualstudio-plain" ],
            [ "Github", "github-plain" ],
            [ "Claude Code", "claudecode-plain" ],
            [ "Jira", "jira-plain" ],
            [ "HacknPlan - Trello", "trello-plain" ]
        ]
    };

    const softSkills = [ "Teamwork & Cooperation", "Problem Solving", "Organization", "Leadership", "Adaptation", "Fast Learning" ];

    const skillsContainer = LX.makeContainer( [ null, "auto" ], "border-t-color", "", area );
    LX.makeContainer( [ "auto", "auto" ], "section-title text-foreground font-bold font-code", "Skills", skillsContainer );

    LX.makeContainer( [ "auto", "auto" ], "info-list", `
        ${ Object.entries( hardSkills ).map( ( [ group, skills ] ) => `
        <div class="info-row">
            <div class="info-label">${ group }</div>
            <div class="info-grid">${ skills.map( ( [ name, icon ] ) => `
                <div class="flex flex-row gap-3 items-center"><span style="font-size:1.75rem" class="shrink-0 devicon-${ icon }"></span><span class="text-secondary-foreground">${ name }</span></div>` ).join( "" ) }
            </div>
        </div>` ).join( "" ) }
        <div class="info-row">
            <div class="info-label">Soft Skills</div>
            <div class="info-grid">${ softSkills.map( name => `
                <span class="text-secondary-foreground">${ name }</span>` ).join( "" ) }
            </div>
        </div>
        <div class="info-row">
            <div class="info-label">Languages</div>
            <div class="info-grid">${ languages.map( ( [ name, level ] ) => `
                <div class="flex flex-col"><span class="text-secondary-foreground">${ name }</span><span class="text-muted-foreground">${ level }</span></div>` ).join( "" ) }
            </div>
        </div>
    `, skillsContainer );
}

// Content
{
    LX.makeContainer( [ "auto", "auto" ], "section-title text-foreground font-bold font-code border-t-color", "Projects", area );

    const tabs = area.addTabs( { parentClass: "project-tabs", sizes: [ "auto", "auto" ], contentClass: "project-content" } );

    const makeProjectCard = ( project, parent ) => {

        // Projects without url are not clickable
        const card = LX.makeElement( project.url ? "a" : "div", "project-card decoration-none", `
            <div class="project-media">
                <img src="previews/${ project.preview ?? "project_preview" }.png" alt="" loading="lazy">
            </div>
            <div class="project-info">
                <div class="project-heading">
                    <span class="project-name">${ project.name }</span>
                    ${ project.url ? LX.makeIcon( "ArrowUpRight", { svgClass: "project-arrow" } ).innerHTML : "" }
                </div>
                <span class="project-description">${ project.description ?? "" }</span>
                <span class="project-year">${ project.year ?? "" }</span>
            </div>`, parent );

        if( project.url )
        {
            card.href = project.url;
            card.target = "_blank";
            card.rel = "noopener";
        }

        tiltCard( card );

        const media = card.querySelector( ".project-media" );

        if( project.content?.type === "badge" )
        {
            media.appendChild( LX.badge( project.content.html ?? "", "contrast border-color absolute top-0 right-0 m-2", { asElement: true } ) );
        }

        if( !project.video && !project.iVideo )
        {
            return;
        }

        LX.makeElement( "span", "project-play", LX.makeIcon( "Play", { svgClass: "sm" } ).innerHTML, media );

        // Videos are loaded and played on hover
        if( project.video )
        {
            const video = LX.makeElement( "video", "", "", media );
            video.loop = true;
            video.preload = "none";
            video.src = project.video;
            video.volume = project.videoVolume ?? 0.4;
            video.addEventListener( "playing", () => card.classList.add( "playing" ) );

            card.addEventListener( "mouseenter", () => {
                video.muted = false;
                video.play().catch( ( err ) => {
                    // Browsers block sound until the user interacts with the page, so play it muted
                    if( err.name !== "NotAllowedError" || !card.matches( ":hover" ) ) return;
                    video.muted = true;
                    video.play().catch( () => {} );
                } );
            } );

            card.addEventListener( "mouseleave", () => {
                card.classList.remove( "playing" );
                video.pause();
            } );
        }
        else
        {
            const iframe = LX.makeElement( "iframe", "", "", media );
            iframe.allow = "autoplay";
            iframe.tabIndex = -1;
            iframe.addEventListener( "load", () => {
                if( iframe.src === project.iVideo ) card.classList.add( "playing" );
            } );

            card.addEventListener( "mouseenter", () => {
                iframe.src = project.iVideo;
            } );

            card.addEventListener( "mouseleave", () => {
                card.classList.remove( "playing" );
                iframe.src = "about:blank";
            } );
        }
    };

    for( const [ name, type ] of [ [ "Graphics", "graphics" ], [ "Games", "game" ], [ "Web", "web" ] ] )
    {
        const list = LX.makeContainer( [ null, "auto" ], "project-list" );
        tabs.add( name, list, { selected: type === "graphics", onSelect: () => revealCards( list ) } );
        projects.filter( p => p.type === type ).forEach( p => makeProjectCard( p, list ) );
        revealCards( list );
    }
}

// Publications
{
    const pubContainer = LX.makeContainer( [ null, "auto" ], "border-t-color", "", area.root );
    const title = LX.makeContainer( [ "auto", "auto" ], "section-title text-foreground font-bold font-code", "Publications", pubContainer );

    LX.makeContainer( [ "auto", "auto" ], "info-list", `
        <div class="info-row">
            <div class="info-label">2026</div>
            <div class="flex flex-col gap-1">
                <span class="text-muted-foreground">Juan S. Marquerie, <span class="text-secondary-foreground font-semibold">Alejandro Rodríguez</span>, Pablo L. García, Ricardo Marques, and Josep Blat.</span>
                <span class="text-foreground font-bold">Rooms: A WebGPU-Based VR Platform for Intuitive 3D Sculpting and Animation. IEEE Computer Graphics and Applications, vol. 46, no. 5, pp. 32-45.</span>
                <a class="text-md text-secondary-foreground decoration-none hover:text-underline" style="overflow-wrap:anywhere" href="https://doi.org/10.1109/mcg.2026.3714587">https://doi.org/10.1109/mcg.2026.3714587</a>
            </div>
        </div>
        <div class="info-row">
            <div class="info-label">2025</div>
            <div class="flex flex-col gap-1">
                <span class="text-muted-foreground"><span class="text-secondary-foreground font-semibold">Alejandro Rodríguez</span>, Pablo Luis García, Juan Sebastián Marquerie, Ricardo Marques, and Josep Blat.</span>
                <span class="text-foreground font-bold">A Cross-Platform, WebGPU-Based 3D Engine for Real-Time Rendering and XR Applications. In Proceedings of the 30th International Conference on 3D Web Technology (Web3D '25).</span>
                <a class="text-md text-secondary-foreground decoration-none hover:text-underline" style="overflow-wrap:anywhere" href="https://dl.acm.org/doi/10.1145/3746237.3746305">https://dl.acm.org/doi/10.1145/3746237.3746305</a>
            </div>
        </div>
        <div class="info-row">
            <div class="info-label">2025</div>
            <div class="flex flex-col gap-1">
                <span class="text-muted-foreground">Boris Bellalta, Miguel Casasnovas, Ferran Maura, <span class="text-secondary-foreground font-semibold">Alejandro Rodríguez</span>, Juan S. Marquerie, Pablo L. García, Francesc Wilhelmi, Josep Blat.</span>
                <span class="text-foreground font-bold">Understanding the Wi-Fi and VR streaming interplay: A comprehensible simulation and experimental study. Journal of Network and Computer Applications.</span>
                <a class="text-md text-secondary-foreground decoration-none hover:text-underline" style="overflow-wrap:anywhere" href="https://doi.org/10.1016/j.jnca.2025.104391">https://doi.org/10.1016/j.jnca.2025.104391</a>
            </div>
        </div>
    `, pubContainer );
}

// Education
{
    const edContainer = LX.makeContainer( [ null, "auto" ], "border-t-color", "", area.root);
    const title = LX.makeContainer( [ "auto", "auto" ], "section-title text-foreground font-bold font-code", "Education", edContainer );

    LX.makeContainer( [ "auto", "auto" ], "info-list", `
        <div class="info-row">
            <div class="info-label">2020-2021</div>
            <div class="flex flex-col gap-1">
                <span class="text-muted-foreground">Barcelona School of Management (Pompeu Fabra University).</span>
                <span class="text-foreground font-bold">M.S. degree in Design and Creation of Videogames.</span>
                <span class="text-md text-secondary-foreground">Barcelona, Spain</span>
            </div>
        </div>
        <div class="info-row">
            <div class="info-label">2014-2018</div>
            <div class="flex flex-col gap-1">
                <span class="text-muted-foreground">Pompeu Fabra University.</span>
                <span class="text-foreground font-bold">B.S. degree in Computer Science.</span>
                <span class="text-md text-secondary-foreground">Barcelona, Spain</span>
            </div>
        </div>
        <div class="info-row">
            <div class="info-label">2015</div>
            <div class="flex flex-col gap-1">
                <span class="text-muted-foreground">Cambridge School.</span>
                <span class="text-foreground font-bold">FCE (First Certificate in English).</span>
                <span class="text-md text-secondary-foreground">Barcelona, Spain</span>
            </div>
        </div>
    `, edContainer );
}

// Footer
{
    // Lucide no longer ships brand icons, so register LinkedIn manually (path from devicon)
    LX.registerIcon( "Linkedin", `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 128 128"><path d="M116 3H12a8.91 8.91 0 00-9 8.8v104.42a8.91 8.91 0 009 8.78h104a8.93 8.93 0 009-8.81V11.77A8.93 8.93 0 00116 3zM39.17 107H21.06V48.73h18.11zm-9-66.21a10.5 10.5 0 1110.49-10.5 10.5 10.5 0 01-10.54 10.48zM107 107H88.89V78.65c0-6.75-.12-15.44-9.41-15.44s-10.87 7.36-10.87 15V107H50.53V48.73h17.36v8h.24c2.42-4.58 8.32-9.41 17.13-9.41C103.6 47.28 107 59.35 107 75z"/></svg>`, "solid" );

    const footer = new LX.Footer( {
        className: "border-top",
        parent: LX.root,
        xcolumns: [
            {
                title: "LexGUI",
                items: [
                    { title: "Source code on Github", link: "https://github.com/jxarco/lexgui.js/" }
                ]
            },
            {
                title: "Projects",
                items: [
                    { title: "Animics", link: "https://animics.gti.upf.edu/" },
                    { title: "Performs", link: "https://performs.gti.upf.edu/" }
                ]
            },
            {
                title: "References",
                items: [
                    { title: "shadcn/ui", link: "https://ui.shadcn.com/" },
                    { title: "Radix UI", link: "https://www.radix-ui.com/" },
                ]
            }
        ],
        credits: `${ new Date().getUTCFullYear() } Alex Rodríguez. Website source code on GitHub.<br>
            WebGPU logo by <a class="hover:text-underline" href="https://www.w3.org/">W3C</a> (<a class="hover:text-underline" href="https://creativecommons.org/licenses/by/4.0/">CC BY 4.0</a>).
            WebXR logo by the <a class="hover:text-underline" href="https://github.com/immersive-web/webxr-samples">Immersive Web Community Group</a>.`,
        socials: [
            { title: "Github", link: "https://github.com/jxarco", icon: "Github@solid" },
            { title: "LinkedIn", link: "https://www.linkedin.com/in/alejandro-roco/", icon: "Linkedin@solid" }
        ]
    } );
}

revealSections( LX.root );
