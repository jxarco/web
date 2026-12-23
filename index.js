import { LX } from 'lexgui';
import 'lexgui/extensions/CodeEditor.js';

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

    LX.addSignal( "@on_new_color_scheme", ( el, value ) => {
        // 
    } );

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
    const header = LX.makeContainer( [ null, "auto" ], "header-area flex flex-row border-t-color", "", area );

    const headerLeft = LX.makeContainer( [ null, "auto" ], "flex flex-col gap-2 px-10 py-8", `
        <p class="text-secondary-foreground" style="max-width:32rem">Software developer.</p>
        <p class="text-4xl font-bold">Alex Rodríguez</p>
        <p class="leading-normal text-secondary-foreground" style="max-width:48rem"> +8 years as a research and development engineer at Pompeu Fabra
        University, teaching roles in Computer Graphics and Game Development. Passionate about videogames, graphics and web front-end :)</p>
    `, header );

    const headerRight = LX.makeContainer( [ null, "auto" ], "contact-rect flex flex-col gap-2 px-10 py-8 justify-center items-end", `
    <p class="text-foreground text-end">
    alexroco.30@gmail.com<br>
    +34 634707943<br>
    08150, Barcelona<br>
    </p>
    <p class="text-md text-end">
    <div class="flex flex-col gap-1 text-end text-muted-foreground">
        <span>Other links:</span>
        <a class="decoration-none hover:text-underline" href="https://jxarco.itch.io/">jxarco.itch.io</a>
        <a class="decoration-none hover:text-underline" href="https://www.youtube.com/watch?v=FcAQGF1KXts">youtube.com/coding-reel</a>
        <div class="flex flex-row gap-2 mt-2 justify-end">
            <a class="decoration-none hover:text-foreground" href="https://github.com/jxarco/"><span style="font-size:1.5rem" class="devicon-github-plain cursor-pointer"></span></a>
            <a class="decoration-none hover:text-foreground" href="https://www.linkedin.com/in/alejandro-roco/"><span style="font-size:1.5rem" class="devicon-linkedin-plain cursor-pointer"></span></a>
        </div>
    </div>
    </p>`, header );

    const cvDownloadButton = LX.makeContainer( [ "128px", "auto" ], "flex mt-2 p-4 cursor-pointer hover:bg-secondary border-color text-center justify-center", `
        <div class="flex flex-row gap-3 items-center">${ LX.makeIcon( "FilePdf", { svgClass: "xl text-foreground" } ).innerHTML }<span class="text-foreground">CV</span></div>
    `, headerLeft );

    cvDownloadButton.addEventListener( "click", ( e ) => {
        window.open( "data/CV_ARodriguez_2025.pdf", "_blank" );
    } );
}

// Skills
{
    const skillsContainer = LX.makeContainer( [ null, "auto" ], "border-t-color", "", area );
    const title = LX.makeContainer( [ "auto", "auto" ], "text-foreground px-8 pt-6 font-bold font-code text-xl", "Skills", skillsContainer );
    const innerCont = LX.makeContainer( [ "100%", "100%" ], "md:flex flex-row", "", skillsContainer );

    LX.makeContainer( [ "auto", "auto" ], "flex flex-col w-full md:w-1/2 gap-2 px-10 py-8 items-center text-center", `
    <span class="text-xl font-heavy mb-4 text-muted-foreground">Languages</span>
    <div class="flex flex-col gap-4">
        <span class="text-secondary-foreground">Spanish: Native</span>
        <span class="text-secondary-foreground">Catalan: Native</span>
        <span class="text-secondary-foreground">English: Professional Proficiency</span>
    </div>`, innerCont );

        LX.makeContainer( [ "auto", "auto" ], "flex flex-col w-full md:w-1/2 gap-2 px-10 py-8 items-center text-center", `
        <span class="text-xl font-heavy mb-4 text-muted-foreground">Hard Skills</span>
        <div class="grid gap-4" style="grid-template-columns:repeat(2, 1fr)">
            <div class="flex flex-row gap-3 items-center"><span style="font-size:1.75rem" class="devicon-cplusplus-plain"></span><span class="text-secondary-foreground">C++</span></div>
            <div class="flex flex-row gap-3 items-center"><span style="font-size:1.75rem" class="devicon-javascript-plain"></span><span class="text-secondary-foreground">JavaScript</span></div>
            <div class="flex flex-row gap-3 items-center"><span style="font-size:1.75rem" class="devicon-c-plain"></span><span class="text-secondary-foreground">C</span></div>
            <div class="flex flex-row gap-3 items-center"><span style="font-size:1.75rem" class="devicon-typescript-plain"></span><span class="text-secondary-foreground">TypeScript</span></div>
            <div class="flex flex-row gap-3 items-center"><span style="font-size:1.75rem" class="devicon-python-plain"></span><span class="text-secondary-foreground">Python</span></div>
            <div class="flex flex-row gap-3 items-center"><span style="font-size:1.75rem" class="devicon-html5-plain"></span><span class="text-secondary-foreground">HTML5 - CSS</span></div>
            <div class="flex flex-row gap-3 items-center"><span style="font-size:1.75rem" class="devicon-visualstudio-plain"></span><span class="text-secondary-foreground">Visual Studio</span></div>
            <div class="flex flex-row gap-3 items-center"><span style="font-size:1.75rem" class="devicon-godot-plain"></span><span class="text-secondary-foreground">Godot - GDScript</span></div>
            <div class="flex flex-row gap-3 items-center"><span style="font-size:1.75rem" class="devicon-unrealengine-plain"></span><span class="text-secondary-foreground">Unreal Engine</span></div>
            <div class="flex flex-row gap-3 items-center"><span style="font-size:1.75rem" class="devicon-lua-plain"></span><span class="text-secondary-foreground">LUA</span></div>
            <div class="flex flex-row gap-3 items-center"><span style="font-size:1.75rem" class="devicon-webgpu-plain"></span><span class="text-secondary-foreground">WebGL - WebGPU</span></div>
            <div class="flex flex-row gap-3 items-center"><span style="font-size:1.75rem" class="devicon-opengl-plain"></span><span class="text-secondary-foreground">OpenGL - Dx11</span></div>
            <div class="flex flex-row gap-3 items-center"><span style="font-size:1.75rem" class="devicon-appwrite-plain"></span><span class="text-secondary-foreground">Appwrite - Firebase</span></div>
            <div class="flex flex-row gap-3 items-center"><span style="font-size:1.75rem" class="devicon-threejs-original"></span><span class="text-secondary-foreground">Three.JS</span></div>
            <div class="flex flex-row gap-3 items-center"><span style="font-size:1.75rem" class="devicon-github-plain"></span><span class="text-secondary-foreground">Github</span></div>
            <div class="flex flex-row gap-3 items-center"><span style="font-size:1.75rem" class="devicon-trello-plain"></span><span class="text-secondary-foreground">HacknPlan - Trello</span></div>
        </div>
    `, innerCont );

    LX.makeContainer( [ "auto", "auto" ], "flex flex-col w-full md:w-1/2 gap-2 px-10 py-8 items-center text-center", `
    <span class="text-xl font-heavy mb-4 text-muted-foreground">Soft Skills</span>
    <div class="flex flex-col gap-4">
        <span class="text-secondary-foreground">Teamwork & Cooperation</span>
        <span class="text-secondary-foreground">Problem Solving</span>
        <span class="text-secondary-foreground">Organization</span>
        <span class="text-secondary-foreground">Leadership</span>
        <span class="text-secondary-foreground">Adaptation</span>
        <span class="text-secondary-foreground">Fast Learning</span>
    </div>`, innerCont );
}

// Content
{
    LX.makeContainer( [ "auto", "auto" ], "text-foreground px-8 pt-6 font-bold font-code text-xl border-t-color", "Projects", area );

    const tabs = area.addTabs( { parentClass: "p-4", sizes: [ "auto", "auto" ], contentClass: "p-6 pt-0" } );
    console.log(tabs)

    const listProjects = ( type, container ) => {

        const listContainer = LX.makeContainer( ["100%", "auto"], "grid project-list gap-4 p-4 justify-center", "", container );

        for( const project of projects ?? [] )
        {
            if( project.type !== type )
            {
                continue;
            }

            const projectItem = LX.makeElement( "li", "relative project-item rounded-lg bg-secondary hover:bg-tertiary cursor-pointer overflow-hidden flex flex-col h-auto", "", listContainer );

            const projectPreview = LX.makeElement( "img", "rounded-t-lg bg-secondary hover:bg-tertiary w-full border-none", "", projectItem );
            projectPreview.src = project.preview ? `previews/${ project.preview }.png` : "previews/project_preview.png";

            if( project.video )
            {
                const projectVideo = LX.makeElement( "video", "absolute rounded-t-lg w-full border-none pointer-events-none", "", projectItem );
                projectVideo.setAttribute( "disablePictureInPicture", false );
                projectVideo.setAttribute( "disableRemotePlayback", false );
                projectVideo.setAttribute( "loop", true );
                projectVideo.setAttribute( "async", true );
                projectVideo.style.transition = "opacity 0.2s ease-out";
                projectVideo.style.opacity = "0";
                projectVideo.preload = "none"; // Downloaded on first hover
                projectVideo.src = project.video;
                projectVideo.volume = project.videoVolume ?? 0.4;
            }
            else if( project.iVideo )
            {
                const projectVideo = LX.makeElement( "iframe", "absolute rounded-t-lg w-full h-full border-none", "", projectItem );
                projectVideo.setAttribute( "allow", "" );
                projectVideo.style.transition = "opacity 0.2s ease-out";
                projectVideo.style.opacity = "0";
                // The player is loaded on hover, show it only once it's ready
                projectVideo.addEventListener( "load", () => {
                    if( projectVideo.src === project.iVideo ) projectVideo.style.opacity = "1";
                } );
            }

            const projectDesc = LX.makeContainer( ["100%", "100%"], "flex flex-row rounded-b-lg gap-6 p-4 items-center", `
                <div class="flex flex-col gap-1 w-full">
                    <div class="flex flex-row items-center">
                        <div class="text-lg font-bold"><span>${ project.name }</span></div>
                        <div class="text-sm font-light text-secondary-foreground text-end ml-auto"><span>${ project.year ?? "" }</div>
                    </div>
                    <div class="text-md font-light text-secondary-foreground"><span class="xline-clamp-1">${ project.description ?? "" }</div>
                </div>`, projectItem );

            if( project.content )
            {
                switch( project.content?.type )
                {
                    case "badge":
                        const b = LX.badge( project.content?.html ?? "", "contrast border-color absolute top-0 right-0 m-2", { asElement: true } );
                        projectItem.appendChild( b );
                        break;
                }
            }

            projectItem.addEventListener( "click", ( e ) => {
                console.log(e)
                if( project.url ) window.open( project.url, "_blank" );
            } );

            projectItem.addEventListener( "mouseenter", ( e ) => {
                if( !project.video && !project.iVideo ) return;
                e.preventDefault();
                const video = projectItem.querySelector( "video" ) ?? projectItem.querySelector( "iframe" );
                if( project.video )
                {
                    video.style.opacity = "1";
                    video.play().catch( () => {} ); // Rejects if the mouse leaves before it loads
                }
                else video.src = project.iVideo;
            } );

            projectItem.addEventListener( "mouseleave", ( e ) => {
                if( !project.video && !project.iVideo ) return;
                e.preventDefault();
                const video = projectItem.querySelector( "video" ) ?? projectItem.querySelector( "iframe" );
                video.style.opacity = "0";
                if( project.video ) video.pause();
                else video.src = "about:blank";
            } );
        }
    }

    {
        const graphicsProjects = LX.makeContainer( [ null, "auto" ], "flex flex-col border-color rounded-lg overflow-scroll" );
        tabs.add( "Graphics", graphicsProjects, { selected: true } );
        listProjects( "graphics", graphicsProjects );
    }

    {
        const gameProjects = LX.makeContainer( [ null, "auto" ], "flex flex-col border-color rounded-lg overflow-scroll" );
        tabs.add( "Games", gameProjects, { xselected: true } );
        listProjects( "game", gameProjects );
    }

    {
        const webProjects = LX.makeContainer( [ "auto", "auto" ], "flex flex-col border-color rounded-lg overflow-scroll" );
        tabs.add( "Web", webProjects, { xselected: true } );
        listProjects( "web", webProjects );
    }
}

// Publications
{
    const pubContainer = LX.makeContainer( [ null, "auto" ], "border-t-color", "", area.root );
    const title = LX.makeContainer( [ "auto", "auto" ], "text-foreground px-8 pt-6 font-bold font-code text-xl", "Publications", pubContainer );

    LX.makeContainer( [ "auto", "auto" ], "flex flex-col px-10 py-8 gap-6", `
        <div class="md:flex flex-row gap-6">
            <div class="shrink-0 text-2xl font-bold text-foreground">2026</div>
            <div class="flex flex-col gap-1">
                <span class="text-muted-foreground">Juan S. Marquerie, <span class="text-secondary-foreground font-semibold">Alejandro Rodríguez</span>, Pablo L. García, Ricardo Marques, and Josep Blat.</span>
                <span class="text-foreground font-bold">Rooms: A WebGPU-Based VR Platform for Intuitive 3D Sculpting and Animation. IEEE Computer Graphics and Applications, vol. 46, no. 5, pp. 32-45.</span>
                <a class="text-md text-secondary-foreground decoration-none hover:text-underline" style="overflow-wrap:anywhere" href="https://doi.org/10.1109/mcg.2026.3714587">https://doi.org/10.1109/mcg.2026.3714587</a>
            </div>
        </div>
        <div class="md:flex flex-row gap-6">
            <div class="shrink-0 text-2xl font-bold text-foreground">2025</div>
            <div class="flex flex-col gap-1">
                <span class="text-muted-foreground"><span class="text-secondary-foreground font-semibold">Alejandro Rodríguez</span>, Pablo Luis García, Juan Sebastián Marquerie, Ricardo Marques, and Josep Blat.</span>
                <span class="text-foreground font-bold">A Cross-Platform, WebGPU-Based 3D Engine for Real-Time Rendering and XR Applications. In Proceedings of the 30th International Conference on 3D Web Technology (Web3D '25).</span>
                <a class="text-md text-secondary-foreground decoration-none hover:text-underline" style="overflow-wrap:anywhere" href="https://dl.acm.org/doi/10.1145/3746237.3746305">https://dl.acm.org/doi/10.1145/3746237.3746305</a>
            </div>
        </div>
        <div class="md:flex flex-row gap-6">
            <div class="shrink-0 text-2xl font-bold text-foreground">2025</div>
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
    const title = LX.makeContainer( [ "auto", "auto" ], "text-foreground px-8 pt-6 font-bold font-code text-xl", "Education", edContainer );

    LX.makeContainer( [ "auto", "auto" ], "flex flex-col px-10 py-8 gap-4", `
        <div class="flex flex-col gap-1">
            <span class="text-muted-foreground">Barcelona School of Management (Pompeu Fabra University).</span>
            <span class="text-foreground font-bold"> M.S. degree in Design and Creation of Videogames.</span>
            <span class="text-md text-secondary-foreground">Barcelona, Spain, 2020-2021</span>
        </div>
        <div class="flex flex-col gap-1">
            <span class="text-muted-foreground">Pompeu Fabra University.</span>
            <span class="text-foreground font-bold">B.S. degree in Computer Science.</span>
            <span class="text-md text-secondary-foreground">Barcelona, Spain, 2014–2018</span>
        </div>
        <div class="flex flex-col gap-1">
            <span class="text-muted-foreground">Cambridge School.</span>
            <span class="text-foreground font-bold"> FCE (First Certificate in English).</span>
            <span class="text-md text-secondary-foreground">Barcelona, Spain, 2015</span>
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
        credits: `${ new Date().getUTCFullYear() } Alex Rodríguez. Website source code on GitHub.`,
        socials: [
            { title: "Github", link: "https://github.com/jxarco", icon: "Github@solid" },
            { title: "LinkedIn", link: "https://www.linkedin.com/in/alejandro-roco/", icon: "Linkedin@solid" }
        ]
    } );
}