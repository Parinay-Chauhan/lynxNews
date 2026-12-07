import "dotenv/config";
import connectDB from "../db/index.js";
import { Category } from "../models/category.model.js";
import { Article } from "../models/article.model.js";
import { User } from "../models/user.model.js";

const SAMPLE_CATEGORIES = [
    {
        name: "Technology",
        description: "Software, artificial intelligence, hardware, and digital infrastructure coverage.",
    },
    {
        name: "World",
        description: "Global affairs, diplomacy, climate policy, and international reporting.",
    },
    {
        name: "Business",
        description: "Markets, startups, corporate strategy, and macroeconomic trends.",
    },
    {
        name: "Science",
        description: "Space exploration, medicine, energy breakthroughs, and peer-reviewed research.",
    },
    {
        name: "Sports",
        description: "International tournaments, athletics, match analysis, and player profiles.",
    },
    {
        name: "Culture",
        description: "Cinema, architecture, publishing, design, and contemporary arts.",
    },
];

const toSlug = (text) =>
    text
        .toLowerCase()
        .trim()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-+|-+$/g, "");

const SAMPLE_ARTICLES = [
    {
        category: "Technology",
        title: "Open-Weight Reasoning Models Reshape Enterprise Software Workflows",
        summary:
            "Engineering teams are shifting away from monolithic cloud prompts toward smaller, domain-tuned models running inside private VPCs.",
        content:
            "Enterprise software architects are increasingly deploying compact, open-weight reasoning models directly inside virtual private clouds to reduce latency and protect proprietary customer records.\n\nUnlike early generative deployments that routed every user request to external endpoints, modern pipelines pair lightweight classifiers with specialized retrieval indexes. Product leads report sharper unit economics alongside predictable compliance audits.\n\nInfrastructure vendors say demand for quantization tooling and deterministic evaluation harnesses has doubled over the past two quarters, signaling a more disciplined phase of AI adoption.",
        tags: ["ai", "enterprise", "infrastructure"],
        isFeatured: true,
        hoursAgo: 2,
    },
    {
        category: "Technology",
        title: "Browser Engines Tighten Cross-Origin Privacy Rules for Web Apps",
        summary:
            "Updated loopback and third-party cookie restrictions push full-stack teams to modernize API CORS and authentication headers.",
        content:
            "Major browser vendors have rolled out stricter Private Network Access and cross-site cookie policies across desktop and mobile releases.\n\nDevelopers hosting frontends and APIs on separate subdomains now rely on explicit HTTPS origins, SameSite=None cookie flags, and token-based fallback headers. Security researchers note the changes curb silent CSRF and local-network probing attacks.\n\nTooling maintainers have updated starter templates so staging deployments surface misconfigured headers before reaching production.",
        tags: ["web", "security", "browsers"],
        isFeatured: false,
        hoursAgo: 14,
    },
    {
        category: "World",
        title: "Coastal Cities Accelerate Flood-Barrier Upgrades Ahead of Monsoon Season",
        summary:
            "Municipal planners combine permeable transit corridors with automated tidal sensors to protect port districts.",
        content:
            "Port authorities across South and Southeast Asia are fast-tracking drainage and seawall retrofits ahead of peak seasonal rainfall.\n\nRather than relying solely on concrete levees, civil engineers are converting low-lying rail yards and waterfront parks into retention basins capable of absorbing sudden storm surges. Real-time tide gauges feed municipal dispatch centers every five minutes.\n\nUrban economists argue early resilience spending lowers post-storm insurance claims and keeps regional freight corridors moving.",
        tags: ["climate", "cities", "infrastructure"],
        isFeatured: true,
        hoursAgo: 4,
    },
    {
        category: "World",
        title: "High-Speed Rail Corridors Link Regional Manufacturing Hubs Across Europe",
        summary:
            "Cross-border signaling harmonization cuts overnight freight and passenger transfer times between mid-sized industrial cities.",
        content:
            "Transport ministries have finalized shared digital signaling upgrades along three central European rail corridors, eliminating manual locomotive swaps at border crossings.\n\nPassenger operators expect morning express schedules to compete directly with short-haul regional flights on door-to-door travel time. Logistics firms are also booking dedicated overnight parcel slots.\n\nAnalysts view standardized track telemetry as a practical step toward lowering regional transport emissions without expanding highway lanes.",
        tags: ["transport", "europe", "rail"],
        isFeatured: false,
        hoursAgo: 22,
    },
    {
        category: "Business",
        title: "Mid-Market Manufacturers Reinvest Productivity Gains Into Grid Storage",
        summary:
            "Industrial operators pair rooftop solar arrays with battery banks to shield factory margins from peak tariff spikes.",
        content:
            "Mid-sized component manufacturers are deploying on-site lithium-iron-phosphate battery packs to smooth daytime electricity demand charges.\n\nPlant directors say falling pack prices have shortened payback windows to under four years, particularly for facilities running high-draw CNC machining and cold storage lines. Several regional banks now underwrite equipment leases tied directly to verified utility savings.\n\nEnergy consultants expect captive microgrids to become standard line items in industrial expansion budgets.",
        tags: ["energy", "manufacturing", "markets"],
        isFeatured: true,
        hoursAgo: 6,
    },
    {
        category: "Business",
        title: "Subscription Media Outlets Bet on Niche Editorial Bundles for Retention",
        summary:
            "Independent newsrooms report lower churn when pairing daily briefings with curated audio and archival access.",
        content:
            "Digital publishers facing softer programmatic ad rates are leaning into reader-supported bundles built around specialized beats.\n\nNewsroom product teams found that subscribers who engage with at least two formats—such as morning newsletters and weekend deep dives—renew at nearly twice the rate of single-article readers. Clean typography and distraction-free reading layouts also correlate with longer session durations.\n\nSmaller editorial desks are pooling technology stacks to keep engineering overhead lean while competing on reporting depth.",
        tags: ["media", "publishing", "subscriptions"],
        isFeatured: false,
        hoursAgo: 28,
    },
    {
        category: "Science",
        title: "Deep-Ocean Autonomous Gliders Map Thermal Currents Under Polar Shelves",
        summary:
            "Endurance robotics capture year-round salinity and temperature profiles from beneath previously unreachable ice formations.",
        content:
            "Oceanographers have recovered a fleet of acoustic-guided underwater gliders after an eighteen-month mission beneath drifting polar ice.\n\nNavigating without GPS by pinging moored seafloor beacons, the battery-efficient vessels recorded dense warm-water intrusions accelerating basal melt along deep glacial troughs. Satellite radar alone cannot observe these subsurface layers.\n\nClimate modelers say the dataset narrows uncertainty around multi-decade sea-level projections.",
        tags: ["oceans", "robotics", "research"],
        isFeatured: true,
        hoursAgo: 8,
    },
    {
        category: "Science",
        title: "Next-Generation Solid-State Electrolytes Pass 2,000-Cycle Lab Benchmarks",
        summary:
            "Materials scientists demonstrate crack-resistant ceramic separators stable across sub-zero and rapid-charge tests.",
        content:
            "A joint materials consortium published peer-reviewed results showing a sulfur-halide solid electrolyte retaining over ninety percent capacity after two thousand fast-charge cycles.\n\nBy introducing a compliant polymer interlayer at the anode boundary, researchers suppressed microscopic dendrite growth that previously shorted test cells under cold-weather loads.\n\nPilot manufacturing lines will test roll-to-roll coating yields over the coming year before automotive qualification begins.",
        tags: ["batteries", "materials", "physics"],
        isFeatured: false,
        hoursAgo: 34,
    },
    {
        category: "Sports",
        title: "Data-Driven Workload Tracking Extends Fast Bowlers' Peak Test Seasons",
        summary:
            "National cricket academies pair GPS bowling-load sensors with individualized recovery blocks ahead of packed away tours.",
        content:
            "Sports science departments across leading Test-playing nations are recalibrating training schedules around acute-to-chronic bowling load ratios.\n\nWearable inertial units track landing-foot impact forces during net sessions, flagging subtle biomechanical fatigue days before soft-tissue strains surface. Selectors have increasingly rotated pace units across white-ball bilaterals to keep premier quicks sharp for five-day series.\n\nFormer players note the approach preserves express pace deeper into bowlers' thirties without sacrificing match readiness.",
        tags: ["cricket", "analytics", "fitness"],
        isFeatured: true,
        hoursAgo: 10,
    },
    {
        category: "Sports",
        title: "Youth Academies Adopt Small-Sided Formats to Sharpen First-Touch Speed",
        summary:
            "Coaching directors overhaul under-14 training pitches to maximize ball-in-play minutes and spatial awareness.",
        content:
            "Regional football associations are replacing full-field youth scrimmages with high-tempo six-a-side rotations designed to double individual touches per session.\n\nVideo tracking from pilot academies shows young midfielders scanning the pitch significantly more often under tighter pressing zones. Coaches spend less time lecturing from touchlines and more time setting constraint-based drills.\n\nScouts say players graduating from small-sided programs adapt faster to senior tactical transitions.",
        tags: ["football", "academies", "coaching"],
        isFeatured: false,
        hoursAgo: 40,
    },
    {
        category: "Culture",
        title: "Independent Cinemas Revive 70mm Print Festivals for Younger Audiences",
        summary:
            "Restored archival screenings sell out weekend runs as filmgoers seek communal, phone-free theater experiences.",
        content:
            "Neighborhood repertory theaters are reporting brisk ticket sales for curated 70mm and restored 35mm retrospectives.\n\nProgrammers credit word-of-mouth among twenty-something film clubs eager to experience analog projection, live director Q&As, and curated program booklets. Several historic single-screen venues have invested in upgraded carbon-arc and xenon platter maintenance to keep prints circulating safely.\n\nDistributors say theatrical re-releases are now outperforming routine mid-week streaming premieres for specialty titles.",
        tags: ["cinema", "arts", "film"],
        isFeatured: false,
        hoursAgo: 18,
    },
    {
        category: "Culture",
        title: "Adaptive Reuse Architects Turn Century-Old Warehouses Into Public Libraries",
        summary:
            "Timber-and-brick civic retrofits cut embodied carbon while anchoring walkable neighborhood reading rooms.",
        content:
            "Civic design studios are transforming decommissioned waterfront warehouses into daylight-filled public libraries and community archives.\n\nBy preserving original masonry shells and cast-iron columns while inserting cross-laminated timber mezzanines, municipalities save up to forty percent on embodied carbon compared to ground-up concrete construction. Acoustic baffles tucked between exposed rafters keep study halls quiet alongside ground-floor maker spaces.\n\nLibrarians report sharp jumps in evening foot traffic from remote workers and local students alike.",
        tags: ["architecture", "design", "libraries"],
        isFeatured: false,
        hoursAgo: 46,
    },
];

const seedSampleNews = async () => {
    try {
        await connectDB();

        const author =
            (await User.findOne({ role: "admin" }).select("_id email")) ||
            (await User.findOne().select("_id email"));

        if (!author) {
            console.error("No user found in database. Run 'npm run seed' first to create an admin user.");
            process.exit(1);
        }

        const categoryMap = new Map();
        let categoriesCreated = 0;

        for (const item of SAMPLE_CATEGORIES) {
            const slug = toSlug(item.name);
            let categoryDoc = await Category.findOne({ slug });

            if (!categoryDoc) {
                categoryDoc = await Category.create({
                    name: item.name,
                    description: item.description,
                });
                categoriesCreated += 1;
            }
            categoryMap.set(item.name, categoryDoc._id);
        }

        let articlesCreated = 0;
        const now = Date.now();

        for (const item of SAMPLE_ARTICLES) {
            const slug = toSlug(item.title);
            const exists = await Article.exists({ slug });
            if (exists) {
                continue;
            }

            const categoryId = categoryMap.get(item.category);
            if (!categoryId) {
                continue;
            }

            await Article.create({
                title: item.title,
                summary: item.summary,
                content: item.content,
                coverImage: `https://picsum.photos/seed/${slug}/1200/675`,
                category: categoryId,
                author: author._id,
                tags: item.tags,
                status: "published",
                isFeatured: item.isFeatured,
                publishedAt: new Date(now - item.hoursAgo * 60 * 60 * 1000),
            });
            articlesCreated += 1;
        }

        console.log(
            `Sample news seed complete: ${categoriesCreated} category(ies) created, ${articlesCreated} article(s) created.`
        );
        process.exit(0);
    } catch (error) {
        console.error("Sample news seed failed:", error?.message || error);
        process.exit(1);
    }
};

seedSampleNews();
