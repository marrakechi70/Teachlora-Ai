import { z } from 'zod';
import {
  EducationalTemplateSchema,
  type CatalogCategory,
  type ColorPalette,
  type ComplexityLevel,
  type EducationalTemplate,
  type Orientation,
  type PageDimension,
  type ResourceType,
  type VisualStyle,
} from '../types/teachlora';
import { buildQualityChecklist } from '../engine/promptEngine';

interface TopicBlueprint {
  subject: string;
  curriculum: string;
  gradeLevel: string;
  studentAge: string;
  topics: string[];
  objectiveTemplate: (topic: string) => string[];
}

const DIAGRAM_BLUEPRINTS: TopicBlueprint[] = [
  {
    subject: 'Cell & Molecular Biology',
    curriculum: 'NGSS Life Science (MS-LS1 / HS-LS1)',
    gradeLevel: 'Grade 7–10',
    studentAge: '12–16 years',
    topics: [
      'Eukaryotic Animal Cell Ultrastructure',
      'Plant Cell Wall, Vacuole & Chloroplast Anatomy',
      'Prokaryotic Bacterial Cell Cross-Section',
      'Phospholipid Bilayer & Fluid Mosaic Membrane',
      'Passive Diffusion, Osmosis & Active Transport',
      'Mitochondrion Cristae & Cellular Respiration',
      'Chloroplast Thylakoid & Light-Dependent Reactions',
      'Calvin Cycle Carbon Fixation Pathway',
      'DNA Double Helix Nucleotide Base Pairing',
      'DNA Semi-Conservative Replication Fork',
      'mRNA Transcription Inside the Nucleus',
      'Ribosome Translation & Polypeptide Folding',
      'Mitosis Stages: Prophase to Cytokinesis',
      'Meiosis I & II Crossing-Over Genetics',
      'Enzyme-Substrate Lock-and-Key Catalysis',
      'ATP-ADP Phosphorylation Energy Cycle',
      'Endomembrane System: ER to Golgi Vesicle Flow',
      'Cilia, Flagella & Cytoskeleton Filaments',
      'Stem Cell Differentiation Pathways',
      'Bacteriophage Lytic vs Lysogenic Cycle',
      'CRISPR-Cas9 Targeted Gene Editing Mechanism',
      'Neuronal Action Potential & Ion Channels',
      'Synaptic Neurotransmitter Release Junction',
      'Antibody-Antigen Humoral Immune Response',
      'Macrophage Phagocytosis & Lysosome Digestion',
    ],
    objectiveTemplate: (t) => [
      `Accurately label the primary structural components of ${t}.`,
      `Explain the biological function and energy/information flow within ${t}.`,
      `Predict how a structural disruption alters normal outcomes in ${t}.`,
    ],
  },
  {
    subject: 'Human Anatomy & Physiology',
    curriculum: 'NGSS HS-LS1 / IB Biology',
    gradeLevel: 'Grade 8–12',
    studentAge: '13–18 years',
    topics: [
      'Four-Chambered Human Heart & Valve Flow',
      'Pulmonary & Systemic Circulatory Loops',
      'Alveolar Gas Exchange Capillary Membrane',
      'Respiratory Diaphragm Inhalation & Exhalation',
      'Human Brain Lobes & Functional Cortex Map',
      'Spinal Reflex Arc Sensory-Motor Pathway',
      'Human Eye Optics, Retina & Optic Nerve',
      'Inner Ear Cochlea & Auditory Transduction',
      'Digestive Tract Peristalsis & Enzyme Zones',
      'Small Intestine Villi Nutrient Absorption',
      'Kidney Nephron Filtration & Reabsorption',
      'Skeletal Muscle Sarcomere Actin-Myosin Contraction',
      'Long Bone Cross-Section & Marrow Anatomy',
      'Synovial Joint Cartilage & Ligament Mechanics',
      'Endocrine Pituitary-Thyroid Feedback Loop',
      'Pancreatic Insulin-Glucagon Blood Glucose Regulation',
      'Human Skin Epidermis, Dermis & Thermoreceptors',
      'Lymphatic Vessels, Nodes & Spleen Network',
      'Red Blood Cell Hemoglobin Oxygen Binding',
      'Platelet Clotting Cascade & Fibrin Mesh',
      'Liver Lobule Detoxification & Bile Ducts',
      'Dental Tooth Enamel, Dentin & Pulp Structure',
      'Olfactory Epithelium Smell Reception Pathway',
      'Vestibular Semicircular Canals Balance System',
      'Homeostatic Negative Feedback Control Loop',
    ],
    objectiveTemplate: (t) => [
      `Identify key anatomical landmarks and tissue layers in ${t}.`,
      `Trace physiological signaling or transport pathways across ${t}.`,
      `Connect structure to homeostatic function in ${t}.`,
    ],
  },
  {
    subject: 'Botany & Ecology',
    curriculum: 'NGSS MS-LS2 / UK KS3 Science',
    gradeLevel: 'Grade 5–9',
    studentAge: '10–15 years',
    topics: [
      'Flowering Plant Complete Anatomy & Pollination',
      'Leaf Cross-Section: Cuticle, Palisade & Stomata',
      'Xylem & Phloem Vascular Transport Bundles',
      'Dicot vs Monocot Seed Germination Stages',
      'Root Hair Zone & Mycorrhizal Symbiosis',
      'Nitrogen Cycle Soil Bacteria Pathways',
      'Global Carbon Cycle Reservoirs & Fluxes',
      'Phosphorus Sedimentary Biogeochemical Cycle',
      'Terrestrial Ecological Energy Pyramid (10% Rule)',
      'Marine Coral Reef Trophic Food Web',
      'Primary & Secondary Ecological Succession',
      'Temperate Forest Biome Vertical Stratification',
      'Mangrove Coastal Ecosystem Nutrient Buffer',
      'Pollinator Mutualism & Coevolution Diagram',
      'Watershed Eutrophication & Algal Bloom Cascade',
      'Fern Alternation of Generations Life Cycle',
      'Conifer Gymnosperm Pine Cone Reproduction',
      'Fungal Mycelium Decomposer Network',
      'Carnivorous Pitcher Plant Adaptation Anatomy',
      'Desert Xerophyte Water Conservation Structures',
      'Wetland Natural Biofiltration Layers',
      'Symbiosis Comparison: Mutualism, Commensalism, Parasitism',
      'Predator-Prey Population Oscillation Cycle',
      'Invasive Species Trophic Disruption Map',
      'Soil Horizon Profile (O, A, B, C, Bedrock)',
    ],
    objectiveTemplate: (t) => [
      `Label biotic and abiotic elements represented in ${t}.`,
      `Describe matter cycling or energy transfer demonstrated by ${t}.`,
      `Evaluate environmental factors influencing stability in ${t}.`,
    ],
  },
  {
    subject: 'Physics & Mechanics',
    curriculum: 'NGSS MS-PS2 / HS-PS3',
    gradeLevel: 'Grade 7–11',
    studentAge: '12–17 years',
    topics: [
      'Free-Body Force Diagrams on Inclined Planes',
      'Simple Machines: Six Mechanical Advantage Systems',
      'Lever Classes I, II, and III Fulcrum Ratios',
      'Pulley Block-and-Tackle Tension Distribution',
      'Projectile Motion Parabolic Velocity Vectors',
      'Roller Coaster Potential-to-Kinetic Energy Conservation',
      'Pendulum Harmonic Oscillation Energy Exchange',
      'Transverse vs Longitudinal Mechanical Wave Anatomy',
      'Electromagnetic Spectrum Wavelength & Frequency Scale',
      'Light Refraction Through Glass Prism Dispersion',
      'Converging vs Diverging Optical Lens Ray Diagrams',
      'Series vs Parallel Electric Circuit Schematics',
      'Ohm Law Voltage-Current-Resistance Relationship',
      'Electromagnetic Induction Faraday Coil Generator',
      'Direct Current Electric Motor Commutator Cutaway',
      'Heat Transfer: Conduction, Convection & Radiation',
      'Hydraulic Pascal Pressure Piston Multiplication',
      'Archimedes Buoyancy & Fluid Displacement Vectors',
      'Bernoulli Airfoil Lift Pressure Differential',
      'Sound Wave Doppler Effect Frequency Shift',
      'Magnetic Field Lines Around Bar & Horseshoe Magnets',
      'Transformer Step-Up & Step-Down Coil Windings',
      'Solar Photovoltaic Cell Electron-Hole Junction',
      'Wind Turbine Nacelle Gearbox & Rotor Cutaway',
      'Hydroelectric Dam Turbine & Penstock Schematic',
    ],
    objectiveTemplate: (t) => [
      `Interpret physical vectors, waves, or energy states shown in ${t}.`,
      `Relate governing physical laws and variables within ${t}.`,
      `Apply diagram principles to solve real-world mechanics problems in ${t}.`,
    ],
  },
  {
    subject: 'Chemistry & Matter',
    curriculum: 'NGSS MS-PS1 / HS-PS1',
    gradeLevel: 'Grade 7–12',
    studentAge: '12–18 years',
    topics: [
      'Bohr Atomic Model Electron Shells & Nucleus',
      'Quantum Orbital Shapes (s, p, d Subshells)',
      'Ionic vs Covalent Electron Transfer & Sharing',
      'Water Molecule Polarity & Hydrogen Bonding Network',
      'States of Matter Phase Change Heating Curve',
      'Exothermic vs Endothermic Reaction Energy Profiles',
      'Catalyst Activation Energy Lowering Graph',
      'pH Scale Common Acids, Neutrals & Bases',
      'Acid-Base Neutralization Titration Setup',
      'Fractional Distillation Laboratory Column',
      'Paper Chromatography Pigment Separation Setup',
      'Electrolysis of Water Hoffman Voltameter',
      'Galvanic Zinc-Copper Electrochemical Cell',
      'Lithium-Ion Battery Charge & Discharge Schematic',
      'Metallic Bonding Sea of Delocalized Electrons',
      'Carbon Allotropes: Diamond, Graphite & Graphene',
      'Polymerization Chain Monomer Linking Diagram',
      'Ideal Gas Law Particle Collision Kinetic Model',
      'Molar Stoichiometry Mass-Mole Conversion Map',
      'Periodic Table Electronegativity & Atomic Radius Trends',
      'Crystal Lattice Structure of Sodium Chloride',
      'Soap Micelle Hydrophilic-Hydrophobic Emulsification',
      'Buffer Solution Equilibrium Resistance Diagram',
      'Nuclear Fission Chain Reaction vs Stellar Fusion',
      'Radioactive Alpha, Beta & Gamma Penetration Depth',
    ],
    objectiveTemplate: (t) => [
      `Visualize sub-microscopic particle behavior represented in ${t}.`,
      `Connect chemical bonding or thermodynamics principles to ${t}.`,
      `Use correct IUPAC symbols and state notations for ${t}.`,
    ],
  },
  {
    subject: 'Earth Science & Geology',
    curriculum: 'NGSS MS-ESS2 / French SVT Collège',
    gradeLevel: 'Grade 5–9',
    studentAge: '10–15 years',
    topics: [
      'Earth Interior Layers: Crust, Mantle & Core',
      'Divergent, Convergent & Transform Plate Boundaries',
      'Subduction Zone Oceanic Trench & Volcanic Arc',
      'Composite Stratovolcano Magma Chamber Cross-Section',
      'Earthquake Focus, Epicenter & P/S Seismic Waves',
      'Hydrologic Water Cycle Evaporation to Groundwater',
      'Confined Aquifer, Water Table & Artesian Well',
      'Rock Cycle Igneous, Sedimentary & Metamorphic Paths',
      'River Meander Erosion, Oxbow Lake & Delta Formation',
      'Glacial U-Shaped Valley & Moraine Landforms',
      'Atmospheric Layers: Troposphere to Exosphere',
      'Global Hadley, Ferrel & Polar Wind Circulation Cells',
      'Ocean Thermohaline Conveyor Belt Currents',
      'El Niño Southern Oscillation Pacific Shift',
      'Greenhouse Effect Shortwave & Infrared Radiation',
      'Cold Front vs Warm Front Weather Cross-Section',
      'Hurricanes & Tropical Cyclone Eye Wall Anatomy',
      'Karst Limestone Cave Stalactite Formation',
      'Fossil Stratigraphy & Relative Geologic Time Scale',
      'Coastal Sea Breeze & Land Breeze Thermal Cycle',
      'Rain Shadow Orographic Precipitation Barrier',
      'Tsunami Wave Shoaling from Deep Sea to Shore',
      'Geothermal Power Plant Underground Heat Loop',
      'Carbon Sequestration & Ocean Acidification Model',
      'Cloud Classification Altitude & Precipitation Chart',
    ],
    objectiveTemplate: (t) => [
      `Label geological or atmospheric layers and energy drivers in ${t}.`,
      `Trace cyclical Earth system interactions displayed in ${t}.`,
      `Explain surface hazards or climate patterns linked to ${t}.`,
    ],
  },
  {
    subject: 'Astronomy & Space Science',
    curriculum: 'NGSS MS-ESS1 / HS-ESS1',
    gradeLevel: 'Grade 5–10',
    studentAge: '10–16 years',
    topics: [
      'Solar System Terrestrial vs Jovian Planet Scale',
      'Sun Internal Zones: Core, Radiative & Corona',
      'Earth Axial Tilt & Seasonal Solstice Orbits',
      'Eight Lunar Phases Synodic Orbit Diagram',
      'Total Solar Eclipse Umbra & Penumbra Geometry',
      'Lunar Eclipse Earth Shadow Alignment',
      'Spring & Neap Ocean Tidal Gravitational Bulges',
      'Hertzsprung-Russell Stellar Luminosity Diagram',
      'Life Cycle of Sun-Like vs Massive Stars',
      'Supernova Remnant & Neutron Star Formation',
      'Black Hole Event Horizon & Accretion Disk',
      'Milky Way Spiral Galaxy Arms & Halo',
      'Exoplanet Transit Photometry Light Curve',
      'Refracting vs Reflecting Optical Telescope Rays',
      'James Webb Space Telescope Sunshield & Mirrors',
      'International Space Station Modular Layout',
      'Hohmann Transfer Orbit Earth to Mars Trajectory',
      'Comet Nucleus, Coma, Dust & Ion Tails',
      'Asteroid Belt & Kuiper Belt Solar Map',
      'Planetary Magnetosphere Solar Wind Deflection',
      'Aurora Borealis Charged Particle Atmospheric Glow',
      'Kepler Three Laws of Planetary Motion Geometry',
      'Cosmological Redshift & Expanding Universe Grid',
      'Mars Rover Perseverance Scientific Instruments',
      'Multi-Stage Orbital Rocket Launch Sequence',
    ],
    objectiveTemplate: (t) => [
      `Identify celestial bodies, orbital geometry, or spacecraft modules in ${t}.`,
      `Explain gravitational, radiative, or observational physics in ${t}.`,
      `Interpret relative scale and cyclical phenomena shown in ${t}.`,
    ],
  },
  {
    subject: 'Engineering & Environmental Technology',
    curriculum: 'NGSS ETS1 / STEM Pathways',
    gradeLevel: 'Grade 6–12',
    studentAge: '11–18 years',
    topics: [
      'Engineering Design Process Six-Stage Loop',
      'Microcontroller Sensor-Actuator Feedback Circuit',
      'Truss Bridge Compression & Tension Force Map',
      'Passive Solar Architecture Thermal Mass House',
      'Reverse Osmosis Desalination Membrane Flow',
      'Municipal Drinking Water Treatment Plant Stages',
      'Wastewater Biological Activated Sludge Process',
      'Circular Economy Material Recovery Loop',
      'Vertical Hydroponic Farm Nutrient Recirculation',
      'Aquaponics Fish-Bacteria-Plant Symbiosis Loop',
      'Biogas Anaerobic Digester Methane Recovery',
      'Smart Microgrid Solar, Battery & Inverter Flow',
      'Hydrogen Fuel Cell Proton Exchange Membrane',
      'Carbon Capture Direct Air Scrubbing System',
      '3D Printer Fused Deposition Extruder Mechanics',
      'Autonomous Drone Quadcopter Pitch-Roll-Yaw Forces',
      'Fiber Optic Total Internal Reflection Signal Path',
      'Logic Gates (AND, OR, NOT, XOR) Truth Diagram',
      'Robotic Arm Six Degrees of Freedom Joints',
      'Seismic Base-Isolation Skyscraper Damping System',
      'Green Roof Stormwater Retention Layer Profile',
      'Composting Aerobic Decomposition Temperature Phases',
      'Bionic Prosthetic Myoelectric Sensor Control',
      'Satellite GPS Trilateration Signal Geometry',
      'Cleanroom HEPA Laminar Airflow Schematic',
    ],
    objectiveTemplate: (t) => [
      `Map core subsystems, inputs, and outputs inside ${t}.`,
      `Analyze efficiency constraints and sustainability trade-offs in ${t}.`,
      `Propose an iterative engineering improvement to ${t}.`,
    ],
  },
];

const QUIZ_TOPICS: Array<{ subject: string; grade: string; age: string; topic: string }> = [
  { subject: 'Biology', grade: 'Grade 6', age: '11–12 years', topic: 'Cell Organelles & Microscopy Diagnostic Quiz' },
  { subject: 'Biology', grade: 'Grade 7', age: '12–13 years', topic: 'Photosynthesis & Cellular Respiration Formative Check' },
  { subject: 'Biology', grade: 'Grade 8', age: '13–14 years', topic: 'Mendelian Genetics & Punnett Squares Quick Quiz' },
  { subject: 'Biology', grade: 'Grade 9', age: '14–15 years', topic: 'DNA Replication & Protein Synthesis Checkpoint' },
  { subject: 'Biology', grade: 'Grade 10', age: '15–16 years', topic: 'Natural Selection & Adaptation Evidence Quiz' },
  { subject: 'Human Anatomy', grade: 'Grade 7', age: '12–13 years', topic: 'Circulatory & Respiratory System Mastery Quiz' },
  { subject: 'Human Anatomy', grade: 'Grade 8', age: '13–14 years', topic: 'Nervous System & Sensory Receptors Quiz' },
  { subject: 'Human Anatomy', grade: 'Grade 9', age: '14–15 years', topic: 'Digestive Enzymes & Nutrition Quiz' },
  { subject: 'Human Anatomy', grade: 'Grade 10', age: '15–16 years', topic: 'Immune Defense & Vaccines Conceptual Quiz' },
  { subject: 'Ecology', grade: 'Grade 5', age: '10–11 years', topic: 'Food Chains, Food Webs & Decomposers Quiz' },
  { subject: 'Ecology', grade: 'Grade 6', age: '11–12 years', topic: 'Biomes & Animal Adaptations Quiz' },
  { subject: 'Ecology', grade: 'Grade 8', age: '13–14 years', topic: 'Carbon & Nitrogen Cycles Formative Quiz' },
  { subject: 'Ecology', grade: 'Grade 9', age: '14–15 years', topic: 'Biodiversity & Human Impact Quiz' },
  { subject: 'Lab Safety', grade: 'Grade 6–9', age: '11–15 years', topic: 'Science Laboratory Safety Rules & Symbols Quiz' },
  { subject: 'Scientific Method', grade: 'Grade 6–8', age: '11–14 years', topic: 'Variables, Controls & Experimental Design Quiz' },
  { subject: 'Chemistry', grade: 'Grade 6', age: '11–12 years', topic: 'States of Matter & Phase Changes Quiz' },
  { subject: 'Chemistry', grade: 'Grade 7', age: '12–13 years', topic: 'Physical vs Chemical Changes Diagnostic Quiz' },
  { subject: 'Chemistry', grade: 'Grade 8', age: '13–14 years', topic: 'Atomic Structure & Periodic Table Basics Quiz' },
  { subject: 'Chemistry', grade: 'Grade 9', age: '14–15 years', topic: 'Ionic & Covalent Bonding Mastery Quiz' },
  { subject: 'Chemistry', grade: 'Grade 10', age: '15–16 years', topic: 'Balancing Chemical Equations & Conservation of Mass Quiz' },
  { subject: 'Chemistry', grade: 'Grade 10', age: '15–16 years', topic: 'Acids, Bases & pH Scale Applications Quiz' },
  { subject: 'Chemistry', grade: 'Grade 11', age: '16–17 years', topic: 'Mole Concept & Stoichiometry Practice Quiz' },
  { subject: 'Chemistry', grade: 'Grade 11', age: '16–17 years', topic: 'Reaction Rates, Catalysts & Equilibrium Quiz' },
  { subject: 'Chemistry', grade: 'Grade 12', age: '17–18 years', topic: 'Electrochemistry & Redox Reactions Quiz' },
  { subject: 'Chemistry', grade: 'Grade 7', age: '12–13 years', topic: 'Mixtures, Solutions & Separation Techniques Quiz' },
  { subject: 'Physics', grade: 'Grade 5', age: '10–11 years', topic: 'Simple Machines & Everyday Forces Quiz' },
  { subject: 'Physics', grade: 'Grade 6', age: '11–12 years', topic: 'Kinetic & Potential Energy Transformations Quiz' },
  { subject: 'Physics', grade: 'Grade 7', age: '12–13 years', topic: 'Thermal Energy, Conduction & Insulation Quiz' },
  { subject: 'Physics', grade: 'Grade 8', age: '13–14 years', topic: 'Speed, Velocity, Acceleration & Motion Graphs Quiz' },
  { subject: 'Physics', grade: 'Grade 8', age: '13–14 years', topic: 'Newton Three Laws of Motion Scenario Quiz' },
  { subject: 'Physics', grade: 'Grade 9', age: '14–15 years', topic: 'Mechanical Waves, Sound & Frequency Quiz' },
  { subject: 'Physics', grade: 'Grade 9', age: '14–15 years', topic: 'Light Reflection, Refraction & Lenses Quiz' },
  { subject: 'Physics', grade: 'Grade 10', age: '15–16 years', topic: 'Electric Circuits, Ohm Law & Power Quiz' },
  { subject: 'Physics', grade: 'Grade 10', age: '15–16 years', topic: 'Magnetism & Electromagnetism Quiz' },
  { subject: 'Physics', grade: 'Grade 11', age: '16–17 years', topic: 'Work, Momentum & Collisions Quantitative Quiz' },
  { subject: 'Physics', grade: 'Grade 12', age: '17–18 years', topic: 'Modern Physics & Photoelectric Effect Quiz' },
  { subject: 'Earth Science', grade: 'Grade 5', age: '10–11 years', topic: 'Water Cycle & Freshwater Conservation Quiz' },
  { subject: 'Earth Science', grade: 'Grade 6', age: '11–12 years', topic: 'Minerals, Rocks & Rock Cycle Identification Quiz' },
  { subject: 'Earth Science', grade: 'Grade 7', age: '12–13 years', topic: 'Plate Tectonics, Volcanoes & Earthquakes Quiz' },
  { subject: 'Earth Science', grade: 'Grade 7', age: '12–13 years', topic: 'Weathering, Erosion & Deposition Landforms Quiz' },
  { subject: 'Earth Science', grade: 'Grade 8', age: '13–14 years', topic: 'Atmosphere Layers, Fronts & Weather Forecasting Quiz' },
  { subject: 'Earth Science', grade: 'Grade 9', age: '14–15 years', topic: 'Climate Systems, Ocean Currents & Greenhouse Gases Quiz' },
  { subject: 'Earth Science', grade: 'Grade 8', age: '13–14 years', topic: 'Fossils, Geologic Time & Radiometric Dating Quiz' },
  { subject: 'Astronomy', grade: 'Grade 5', age: '10–11 years', topic: 'Planets of the Solar System Comparison Quiz' },
  { subject: 'Astronomy', grade: 'Grade 6', age: '11–12 years', topic: 'Moon Phases, Eclipses & Seasons Quiz' },
  { subject: 'Astronomy', grade: 'Grade 8', age: '13–14 years', topic: 'Gravity, Orbits & Tides Conceptual Quiz' },
  { subject: 'Astronomy', grade: 'Grade 9', age: '14–15 years', topic: 'Stars, Galaxies & Electromagnetic Astronomy Quiz' },
  { subject: 'Environmental Science', grade: 'Grade 7', age: '12–13 years', topic: 'Renewable vs Non-Renewable Energy Resources Quiz' },
  { subject: 'Environmental Science', grade: 'Grade 9', age: '14–15 years', topic: 'Sustainable Agriculture & Watershed Quality Quiz' },
  { subject: 'STEM Engineering', grade: 'Grade 8', age: '13–14 years', topic: 'Engineering Design Constraints & Prototyping Quiz' },
];

const GAME_TOPICS: Array<{ subject: string; grade: string; age: string; topic: string }> = [
  { subject: 'Biology', grade: 'Grade 6–8', age: '11–14 years', topic: 'Cell Organelle Match-Up Card Game' },
  { subject: 'Biology', grade: 'Grade 7–9', age: '12–15 years', topic: 'Photosynthesis Energy Token Board Game' },
  { subject: 'Biology', grade: 'Grade 8–10', age: '13–16 years', topic: 'Genetics Trait Builder Dominoes' },
  { subject: 'Biology', grade: 'Grade 5–7', age: '10–13 years', topic: 'Ecosystem Food Web Survival Deck' },
  { subject: 'Biology', grade: 'Grade 6–8', age: '11–14 years', topic: 'Human Body Systems Classroom Bingo' },
  { subject: 'Biology', grade: 'Grade 9–11', age: '14–17 years', topic: 'DNA Codon-to-Amino-Acid Escape Room' },
  { subject: 'Biology', grade: 'Grade 4–6', age: '9–12 years', topic: 'Pollinator Garden Strategy Board Game' },
  { subject: 'Biology', grade: 'Grade 7–9', age: '12–15 years', topic: 'Immune Defense Squad Cooperative Card Game' },
  { subject: 'Biology', grade: 'Grade 5–8', age: '10–14 years', topic: 'Biome Explorer Habitat Sorting Race' },
  { subject: 'Biology', grade: 'Grade 8–10', age: '13–16 years', topic: 'Mitosis Sequence Speed-Order Deck' },
  { subject: 'Chemistry', grade: 'Grade 7–9', age: '12–15 years', topic: 'Periodic Table Element Hunters Battleship' },
  { subject: 'Chemistry', grade: 'Grade 8–10', age: '13–16 years', topic: 'Valence Bond Builder Card Game' },
  { subject: 'Chemistry', grade: 'Grade 6–8', age: '11–14 years', topic: 'States of Matter Phase-Shift Board Game' },
  { subject: 'Chemistry', grade: 'Grade 8–10', age: '13–16 years', topic: 'pH Detective Acid-Base Sorting Mystery' },
  { subject: 'Chemistry', grade: 'Grade 9–11', age: '14–17 years', topic: 'Chemical Equation Balancer Team Relay' },
  { subject: 'Chemistry', grade: 'Grade 5–7', age: '10–13 years', topic: 'Mixture Separation Lab Challenge Cards' },
  { subject: 'Chemistry', grade: 'Grade 7–9', age: '12–15 years', topic: 'Atomic Symbol & Mass Classroom Bingo' },
  { subject: 'Chemistry', grade: 'Grade 9–12', age: '14–18 years', topic: 'Organic Functional Groups Memory Pairs' },
  { subject: 'Chemistry', grade: 'Grade 6–9', age: '11–15 years', topic: 'Lab Safety Hazard Spotter Escape Quest' },
  { subject: 'Chemistry', grade: 'Grade 10–12', age: '15–18 years', topic: 'Reaction Rate Catalyst Race Board Game' },
  { subject: 'Physics', grade: 'Grade 5–7', age: '10–13 years', topic: 'Simple Machines Workshop Inventor Cards' },
  { subject: 'Physics', grade: 'Grade 7–9', age: '12–15 years', topic: 'Newton Forces Tug-of-War Vector Game' },
  { subject: 'Physics', grade: 'Grade 6–8', age: '11–14 years', topic: 'Energy Transformation Chain Dominoes' },
  { subject: 'Physics', grade: 'Grade 8–10', age: '13–16 years', topic: 'Circuit Architect Series-Parallel Tile Game' },
  { subject: 'Physics', grade: 'Grade 7–9', age: '12–15 years', topic: 'Electromagnetic Spectrum Quest Board Game' },
  { subject: 'Physics', grade: 'Grade 5–8', age: '10–14 years', topic: 'Magnetism & Poles Sorting Bingo' },
  { subject: 'Physics', grade: 'Grade 8–10', age: '13–16 years', topic: 'Optics Mirror & Lens Maze Challenge' },
  { subject: 'Physics', grade: 'Grade 6–9', age: '11–15 years', topic: 'Sound Wave Pitch & Amplitude Guessing Deck' },
  { subject: 'Physics', grade: 'Grade 9–11', age: '14–17 years', topic: 'Motion Graph Storyteller Match Game' },
  { subject: 'Physics', grade: 'Grade 6–8', age: '11–14 years', topic: 'Heat Transfer Detective Card Sort' },
  { subject: 'Earth Science', grade: 'Grade 5–7', age: '10–13 years', topic: 'Rock Cycle Journey Dice Board Game' },
  { subject: 'Earth Science', grade: 'Grade 4–6', age: '9–12 years', topic: 'Water Cycle Droplet Adventure Game' },
  { subject: 'Earth Science', grade: 'Grade 6–8', age: '11–14 years', topic: 'Plate Tectonics Continent Puzzle Relay' },
  { subject: 'Earth Science', grade: 'Grade 6–8', age: '11–14 years', topic: 'Weather Instruments & Fronts Bingo' },
  { subject: 'Earth Science', grade: 'Grade 7–9', age: '12–15 years', topic: 'Fossil Dig Stratigraphy Timeline Deck' },
  { subject: 'Earth Science', grade: 'Grade 5–8', age: '10–14 years', topic: 'Natural Hazard Preparedness Strategy Game' },
  { subject: 'Earth Science', grade: 'Grade 7–9', age: '12–15 years', topic: 'Mineral Mohs Hardness Top-Trumps Deck' },
  { subject: 'Earth Science', grade: 'Grade 8–10', age: '13–16 years', topic: 'Carbon Budget Climate Balance Tabletop Game' },
  { subject: 'Astronomy', grade: 'Grade 4–6', age: '9–12 years', topic: 'Solar System Planet Explorer Card Deck' },
  { subject: 'Astronomy', grade: 'Grade 5–8', age: '10–14 years', topic: 'Lunar Phase Cycle Sequence Dominoes' },
  { subject: 'Astronomy', grade: 'Grade 6–9', age: '11–15 years', topic: 'Space Mission Mars Habitat Escape Room' },
  { subject: 'Astronomy', grade: 'Grade 7–10', age: '12–16 years', topic: 'Constellation & Star Life Cycle Bingo' },
  { subject: 'Astronomy', grade: 'Grade 8–11', age: '13–17 years', topic: 'Exoplanet Habitability Discovery Cards' },
  { subject: 'STEM Engineering', grade: 'Grade 5–8', age: '10–14 years', topic: 'Renewable Energy City Grid Builder Game' },
  { subject: 'STEM Engineering', grade: 'Grade 6–9', age: '11–15 years', topic: 'Bridge Load Challenge Budget Card Game' },
  { subject: 'STEM Engineering', grade: 'Grade 4–7', age: '9–13 years', topic: 'Unplugged Coding Algorithm Path Board Game' },
  { subject: 'STEM Engineering', grade: 'Grade 6–9', age: '11–15 years', topic: 'Robotics Sensor-Action Pair Matching Deck' },
  { subject: 'Environmental Science', grade: 'Grade 5–8', age: '10–14 years', topic: 'Zero-Waste Circular Economy Sorting Game' },
  { subject: 'Environmental Science', grade: 'Grade 7–10', age: '12–16 years', topic: 'Watershed Stewardship Town Council Roleplay' },
  { subject: 'Scientific Inquiry', grade: 'Grade 6–9', age: '11–15 years', topic: 'Hypothesis & Variable Detective Mystery Deck' },
];

const ACTIVITY_THEMES: Array<{
  subject: string;
  grade: string;
  age: string;
  topics: string[];
}> = [
  {
    subject: 'Biology Inquiry Labs',
    grade: 'Grade 6–10',
    age: '11–16 years',
    topics: [
      'Onion Epidermis & Cheek Cell Wet-Mount Microscopy Lab',
      'Potato Core Osmosis in Sucrose Solutions Investigation',
      'Spinach Leaf Disk Floating Photosynthesis Rate Lab',
      'Yeast Fermentation Balloon CO2 Production Experiment',
      'Strawberry DNA Extraction Kitchen-Safe Inquiry Lab',
      'Catalase Enzyme Activity in Potato & Hydrogen Peroxide',
      'Seed Germination Light vs Moisture Controlled Study',
      'Stomata Nail-Polish Impression Leaf Density Count',
      'Heart Rate Recovery After Aerobic Exercise Data Lab',
      'Lung Vital Capacity Water-Displacement Measurement',
      'Bean Natural Selection Bird-Beak Foraging Simulation',
      'Soil Microorganism Decomposition Jar Observation',
      'Plant Phototropism Cardboard Maze Growth Lab',
      'Transpiration Capillary Action Celery Dye Tracking',
      'Sensory Two-Point Touch Receptor Mapping Activity',
      'Bread Mold Moisture & Temperature Growth Inquiry',
      'Paper Model of DNA Transcription & Codon Decoding',
      'Pond Water Micro-Invertebrate Biodiversity Census',
      'Food Label Macromolecule Calorimetry Comparison',
      'Antibiotic Resistance Paper-Disk Modeling Activity',
      'Mitosis Pipe-Cleaner Chromosome Modeling Workshop',
      'Owl Pellet Food Web Skeletal Reconstruction Lab',
      'Compost Column Microbial Heat-Generation Tracker',
      'Pollinator Flower Dissection & Pollen Microscopy',
      'Hydroponic Kratky Jar Lettuce Growth Investigation',
    ],
  },
  {
    subject: 'Chemistry Hands-On Labs',
    grade: 'Grade 6–11',
    age: '11–17 years',
    topics: [
      'Red Cabbage Natural pH Indicator Kitchen Chemistry Lab',
      'Endothermic vs Exothermic Bag Reaction Calorimetry',
      'Conservation of Mass Baking Soda & Vinegar Sealed Flask',
      'Candy Ink & Leaf Pigment Paper Chromatography Lab',
      'Density Rainbow Layered Sugar Solution Column',
      'Alka-Seltzer Temperature & Surface Area Reaction Rate',
      'Salt & Sand Filtration, Evaporation & Magnetism Separation',
      'Growing Alum & Epsom Salt Geometric Crystal Lab',
      'Electrolysis of Saltwater Pencil-Graphite Cell Lab',
      'Non-Newtonian Cornstarch Oobleck Viscosity Inquiry',
      'Copper Penny Oxidation & Acid Cleaning Investigation',
      'Molecular Geometry Marshmallow & Toothpick VSEPR Lab',
      'Boyle Law Syringe Pressure-Volume Data Collection',
      'Milk, Dish Soap & Food Coloring Surface Tension Lab',
      'Rust Prevention Oil, Paint & Galvanized Nail Study',
      'Hard vs Soft Water Soap Suds Titration Activity',
      'Polymer Cross-Linking Safe Borax-Free Slime Lab',
      'Evaporative Cooling Rubbing Alcohol vs Water Sensors',
      'Metal Reactivity Series Safe Acid-Drop Microplate Lab',
      'Lemon & Potato Galvanic LED Voltage Circuit Lab',
      'Flame Test Safe Salt Emission Spectrum Observation',
      'Ice Cream Freezing Point Depression Salt-Ice Lab',
      'Emulsifier Egg-Lecithin Oil-Water Stability Inquiry',
      'Diffusion Rate of Food Dye in Hot vs Cold Water',
      'Biodegradable Starch Bioplastic Film Engineering Lab',
    ],
  },
  {
    subject: 'Physics & Motion Labs',
    grade: 'Grade 5–11',
    age: '10–17 years',
    topics: [
      'Toy Car Ramp Friction & Inclined Plane Acceleration Lab',
      'Simple Pendulum Length vs Period Timing Investigation',
      'Paper Helicopter Terminal Velocity Wing-Area Lab',
      'Rubber-Band Powered Catapult Projectile Range Study',
      'Egg-Drop Impulse & Crumple Zone Safety Engineering',
      'Aluminum Foil Boat Buoyancy & Cargo Mass Challenge',
      'Cardboard Solar Oven Thermal Absorption & Reflection',
      'Series vs Parallel LED Copper-Tape Circuit Workshop',
      'Nail & Copper Wire Electromagnet Coil-Count Lab',
      'Pinhole Camera Ray Optics Inverted Image Builder',
      'Straw Pan-Flute Sound Pitch & Pipe Length Lab',
      'Slinky Transverse & Longitudinal Wave Speed Lab',
      'Balloon Rocket Newton Third Law Thrust Measurement',
      'Marble Roller Coaster Conservation of Energy Track',
      'Pulley Mechanical Advantage Spring-Scale Lift Lab',
      'Insulation Material Heat-Retention Cup Comparison',
      'Homopolar Battery-Magnet Spinning Wire Motor Lab',
      'Refraction Laser-Pointer Angle through Acrylic Block',
      'Magnetic Field Iron-Filing Mapping Investigation',
      'Water Wheel Hydro-Turbine Lifting Washer Challenge',
      'Wind Turbine Cardboard Blade Pitch Efficiency Lab',
      'Standing Wave Jump-Rope Node & Antinode Activity',
      'Static Electricity Electroscope Foil-Leaf Detector',
      'Domino Momentum Chain Energy Transfer Investigation',
      'Acoustic Soundproofing Shoebox Decibel Meter Lab',
    ],
  },
  {
    subject: 'Earth & Space Inquiry Activities',
    grade: 'Grade 5–9',
    age: '10–15 years',
    topics: [
      'Stream Table River Erosion & Floodplain Modeling Lab',
      'DIY Sand-Gravel-Charcoal Aquifer Water Filtration Lab',
      'Graham Cracker Plate Tectonics Boundary Modeling',
      'Crayon Shavings Simulated Rock Cycle Heating & Pressure',
      'Soda-Bottle Cloud-in-a-Jar Condensation Pressure Lab',
      'Mini Greenhouse Gas Jar Lamp Temperature Tracking',
      'Anemometer & Rain Gauge Schoolyard Weather Station',
      'Soil Texture Ribbon & Percolation Permeability Lab',
      'Oreo & Lamp Flashlight Moon Phase 3D Orbit Model',
      'Toilet-Paper Solar System Scale Distance Walk Lab',
      'Sundial Shadow Length Solar Noon Tracking Activity',
      'Flour & Cocoa Powder Impact Crater Velocity Lab',
      'Seismograph Shoebox Cup Shake-Table Recorder Lab',
      'Ocean Salinity & Cold Water Density Current Tank',
      'Fossil Cast & Mold Plaster Stratigraphy Activity',
      'Earthquake-Resistant Spaghetti & Marshmallow Tower',
      'Topographic Contour Map Clay Mountain Slicing Lab',
      'Acid Rain Chalk Weathering Vinegar Exposure Inquiry',
      'Albedo Effect Black vs White Surface Lamp Warming',
      'Spectroscope CD & Cardboard Light Spectrum Viewer',
      'Permafrost Thaw Ice-Sediment Subsidence Model',
      'Coastal Dune Vegetation Wind-Erosion Barrier Lab',
      'Compass Orienteering & Earth Magnetic Declination',
      'Microplastic Water Sample Filtration & Magnifier Audit',
      'Urban Heat Island Infrared Thermometer Campus Survey',
    ],
  },
  {
    subject: 'STEM Engineering Challenges',
    grade: 'Grade 4–10',
    age: '9–16 years',
    topics: [
      'Popsicle Stick Warren Truss Bridge Load-Testing Challenge',
      'Cardboard Hydraulic Syringe Robotic Gripper Build',
      'Balloon-Powered Low-Friction Recycled Car Derby',
      'Mars Lander Parachute Drag & Cushion Design Sprint',
      'Passive Cooling Desert Shelter Thermal Model Challenge',
      'Paper-Column Architectural Load-Bearing Tower Sprint',
      'Recycled Rainwater Harvesting Model Gutters System',
      'Prosthetic Cardboard Hand String-Tendon Prototype',
      'Oil-Spill Containment Boom & Sorbent Cleanup Lab',
      'Solar-Powered Fan Mini House Ventilation Challenge',
      'Rube Goldberg Six-Step Simple Machine Chain Build',
      'Floating Wetland Raft Biofilter Design Challenge',
      'Emergency Hand-Crank Flashlight Gear Ratio Study',
      'Braille Tactile Pattern Inclusive Signage Prototype',
      'Wind-Powered Sail Car Crosswind Tack Challenge',
      'Biomimicry Velcro & Maple-Seed Glider Engineering',
      'Gravity-Fed Drip Irrigation Soil-Moisture Prototype',
      'Acoustic Smartphone Amplifier Recycled Horn Build',
      'Modular Disaster-Relief Flat-Pack Shelter Model',
      'Automated Paper-Sorting Ramp Size-Separator Build',
      'Thermal Lunchbox Phase-Change Liner Challenge',
      'Stormwater Permeable Pavement Gravel-Mix Test',
      'Micro-Satellite CubeSat Sensor Layout Mockup',
      'Accessible Desk Organizer Ergonomic Design Sprint',
      'Zero-Glue Origami Load-Bearing Bookstand Challenge',
    ],
  },
  {
    subject: 'Data Literacy & Scientific Modeling',
    grade: 'Grade 6–12',
    age: '11–18 years',
    topics: [
      'Schoolyard Biodiversity Quadrat Sampling & Graphing',
      'Daily Classroom CO2 Ventilation Trend Analysis',
      'Local Sunrise-Sunset Daylight Curve Sinusoidal Graph',
      'Historical Global Temperature Anomaly Dataset Lab',
      'Stream Water Quality pH, Turbidity & DO Index Lab',
      'Plastic Audit Waste-Stream Pie & Bar Modeling',
      'Pendulum Data Linearization & Slope Error Analysis',
      'Predator-Prey Lynx-Hare Time-Series Graph Inquiry',
      'Vaccination Herd-Immunity Marble Probability Model',
      'Radioactive Half-Life Penny-Flip Decay Curve Lab',
      'School Cafeteria Food-Waste Mass Audit & Proposal',
      'Solar Panel Tilt Angle Voltage Output Optimization',
      'Seed Dispersal Wind-Tunnel Histogram Investigation',
      'Heart Rate vs Exercise Intensity Scatter-Plot Lab',
      'Reaction Time Ruler-Drop Statistical Distribution',
      'Precipitation vs Elevation Rain-Shadow Data Study',
      'Exoplanet Transit Depth Planet-Radius Calculation',
      'Battery Discharge Curve Alkaline vs Rechargeable Lab',
      'Microclimate Shade vs Asphalt Temperature Mapping',
      'Pollinator Visitation Flower-Color Tally Experiment',
      'Noise Pollution Decibel Contour Map of School Grounds',
      'Tidal Range Moon-Phase Correlation Charting Lab',
      'Enzyme Optimum Temperature Curve Interpolation',
      'Water Footprint Personal Consumption Audit Model',
      'Scientific Poster Peer-Review Data Critique Studio',
    ],
  },
];

const ASSESSMENT_TOPICS: Array<{ subject: string; grade: string; age: string; topic: string }> = [
  { subject: 'Biology', grade: 'Grade 7', age: '12–13 years', topic: 'Cell Structure & Function Unit Summative Exam' },
  { subject: 'Biology', grade: 'Grade 7', age: '12–13 years', topic: 'Photosynthesis & Energy Flow CER Performance Task' },
  { subject: 'Biology', grade: 'Grade 8', age: '13–14 years', topic: 'Heredity, Punnett Squares & Pedigree Assessment' },
  { subject: 'Biology', grade: 'Grade 9', age: '14–15 years', topic: 'Molecular Genetics & Mutation Impact Rubric Task' },
  { subject: 'Biology', grade: 'Grade 10', age: '15–16 years', topic: 'Evolution & Phylogenetic Evidence Summative Exam' },
  { subject: 'Human Anatomy', grade: 'Grade 8', age: '13–14 years', topic: 'Homeostasis & Organ Systems Case-Study Assessment' },
  { subject: 'Human Anatomy', grade: 'Grade 10', age: '15–16 years', topic: 'Cardiorespiratory Exercise Physiology Lab Practical' },
  { subject: 'Human Anatomy', grade: 'Grade 11', age: '16–17 years', topic: 'Neuroendocrine Feedback Loops Mastery Assessment' },
  { subject: 'Ecology', grade: 'Grade 6', age: '11–12 years', topic: 'Ecosystem Interactions & Food Webs Unit Test' },
  { subject: 'Ecology', grade: 'Grade 8', age: '13–14 years', topic: 'Biogeochemical Cycles & Watershed CER Assessment' },
  { subject: 'Ecology', grade: 'Grade 10', age: '15–16 years', topic: 'Population Dynamics & Carrying Capacity Exam' },
  { subject: 'Botany', grade: 'Grade 7', age: '12–13 years', topic: 'Plant Vascular Transport & Tropisms Performance Task' },
  { subject: 'Chemistry', grade: 'Grade 6', age: '11–12 years', topic: 'Properties of Matter & Density Lab Practical' },
  { subject: 'Chemistry', grade: 'Grade 7', age: '12–13 years', topic: 'Mixtures, Solutions & Phase Changes Unit Exam' },
  { subject: 'Chemistry', grade: 'Grade 8', age: '13–14 years', topic: 'Atomic Theory & Periodic Trends Summative Test' },
  { subject: 'Chemistry', grade: 'Grade 9', age: '14–15 years', topic: 'Chemical Bonding & Molecular Polarity Assessment' },
  { subject: 'Chemistry', grade: 'Grade 10', age: '15–16 years', topic: 'Chemical Reactions & Conservation of Mass Exam' },
  { subject: 'Chemistry', grade: 'Grade 10', age: '15–16 years', topic: 'Acids, Bases & Titration Practical Rubric' },
  { subject: 'Chemistry', grade: 'Grade 11', age: '16–17 years', topic: 'Stoichiometry & Limiting Reactants Summative Exam' },
  { subject: 'Chemistry', grade: 'Grade 11', age: '16–17 years', topic: 'Thermochemistry & Calorimetry CER Assessment' },
  { subject: 'Chemistry', grade: 'Grade 12', age: '17–18 years', topic: 'Chemical Kinetics & Le Chatelier Equilibrium Exam' },
  { subject: 'Physics', grade: 'Grade 6', age: '11–12 years', topic: 'Forms of Energy & Thermal Transfer Unit Exam' },
  { subject: 'Physics', grade: 'Grade 7', age: '12–13 years', topic: 'Simple Machines & Mechanical Advantage Practical' },
  { subject: 'Physics', grade: 'Grade 8', age: '13–14 years', topic: 'Forces, Motion Graphs & Newton Laws Unit Exam' },
  { subject: 'Physics', grade: 'Grade 9', age: '14–15 years', topic: 'Waves, Sound & Light Optics Summative Assessment' },
  { subject: 'Physics', grade: 'Grade 10', age: '15–16 years', topic: 'Electric Circuits & Electromagnetism Lab Exam' },
  { subject: 'Physics', grade: 'Grade 11', age: '16–17 years', topic: 'Kinematics & Projectile Motion Mastery Test' },
  { subject: 'Physics', grade: 'Grade 11', age: '16–17 years', topic: 'Work, Energy & Momentum Conservation Exam' },
  { subject: 'Physics', grade: 'Grade 12', age: '17–18 years', topic: 'Electromagnetic Induction & Wave-Particle Exam' },
  { subject: 'Earth Science', grade: 'Grade 5', age: '10–11 years', topic: 'Earth Spheres & Water Cycle Performance Assessment' },
  { subject: 'Earth Science', grade: 'Grade 6', age: '11–12 years', topic: 'Minerals, Rock Cycle & Surface Processes Exam' },
  { subject: 'Earth Science', grade: 'Grade 7', age: '12–13 years', topic: 'Plate Tectonics & Seismic Hazard CER Task' },
  { subject: 'Earth Science', grade: 'Grade 8', age: '13–14 years', topic: 'Weather Systems, Fronts & Atmospheric Dynamics Exam' },
  { subject: 'Earth Science', grade: 'Grade 9', age: '14–15 years', topic: 'Global Climate Evidence & Carbon Modeling Assessment' },
  { subject: 'Earth Science', grade: 'Grade 8', age: '13–14 years', topic: 'Geologic Time Scale & Stratigraphy Rubric Task' },
  { subject: 'Astronomy', grade: 'Grade 6', age: '11–12 years', topic: 'Earth-Sun-Moon System Cycles Summative Exam' },
  { subject: 'Astronomy', grade: 'Grade 8', age: '13–14 years', topic: 'Solar System Formation & Gravity Assessment' },
  { subject: 'Astronomy', grade: 'Grade 10', age: '15–16 years', topic: 'Stellar Evolution & Cosmology Evidence Exam' },
  { subject: 'Environmental Science', grade: 'Grade 7', age: '12–13 years', topic: 'Renewable Energy Trade-Offs Decision Assessment' },
  { subject: 'Environmental Science', grade: 'Grade 9', age: '14–15 years', topic: 'Freshwater Pollution Mitigation Performance Task' },
  { subject: 'Environmental Science', grade: 'Grade 11', age: '16–17 years', topic: 'Sustainable Urban Ecosystems Capstone Rubric' },
  { subject: 'STEM Engineering', grade: 'Grade 6', age: '11–12 years', topic: 'Engineering Design Process Portfolio Rubric' },
  { subject: 'STEM Engineering', grade: 'Grade 8', age: '13–14 years', topic: 'Structural Load Testing Iterative Design Evaluation' },
  { subject: 'STEM Engineering', grade: 'Grade 10', age: '15–16 years', topic: 'Clean Energy Microgrid Systems Analysis Task' },
  { subject: 'Scientific Inquiry', grade: 'Grade 6', age: '11–12 years', topic: 'Experimental Variables & Data Tables Practical' },
  { subject: 'Scientific Inquiry', grade: 'Grade 8', age: '13–14 years', topic: 'Claim-Evidence-Reasoning Scientific Argument Exam' },
  { subject: 'Scientific Inquiry', grade: 'Grade 10', age: '15–16 years', topic: 'Statistical Error Analysis & Lab Report Rubric' },
  { subject: 'General Science', grade: 'Grade 5', age: '10–11 years', topic: 'End-of-Year Elementary Science Benchmark Exam' },
  { subject: 'General Science', grade: 'Grade 8', age: '13–14 years', topic: 'Middle School Integrated Science Capstone Exam' },
  { subject: 'General Science', grade: 'Grade 10', age: '15–16 years', topic: 'High School NGSS Cross-Cutting Concepts Assessment' },
];

function createTemplate(params: {
  id: string;
  title: string;
  category: CatalogCategory;
  subject: string;
  topic: string;
  curriculum: string;
  gradeLevel: string;
  studentAge: string;
  resourceType: ResourceType;
  visualStyle: VisualStyle;
  colorPalette: ColorPalette;
  pageDimension: PageDimension;
  orientation: Orientation;
  complexity: ComplexityLevel;
  pageCount: number;
  objectives: string[];
}): EducationalTemplate {
  const config = {
    subject: params.subject,
    topic: params.topic,
    resourceType: params.resourceType,
    curriculum: params.curriculum,
    gradeLevel: params.gradeLevel,
    studentAge: params.studentAge,
    contentLanguage: 'English' as const,
    visualStyle: params.visualStyle,
    colorPalette: params.colorPalette,
    pageDimension: params.pageDimension,
    orientation: params.orientation,
    complexity: params.complexity,
    learningObjectives: params.objectives.join('\n'),
    pageCount: params.pageCount,
    includeTeacherGuide: true,
    includeAnswerKey: true,
    branding: 'Teachlora Academic Catalog',
    exportFormat: 'pdf-print-ready' as const,
    additionalInstructions: 'Maintain accurate scientific notation, print-safe margins, and separate teacher answer keys.',
  };

  return {
    id: params.id,
    title: params.title,
    category: params.category,
    subject: params.subject,
    gradeLevel: params.gradeLevel,
    learningObjectives: params.objectives,
    resourceType: params.resourceType,
    config,
    qualityChecklist: buildQualityChecklist(config),
  };
}

let cachedCatalog: EducationalTemplate[] | null = null;

/**
 * Generates the exact 500-template Teachlora catalog deterministically:
 * - 200 Scientific Visual Diagrams (TL-DIAG-001 .. TL-DIAG-200)
 * - 50 Science Quizzes (TL-QUIZ-001 .. TL-QUIZ-050)
 * - 50 Educational Games (TL-GAME-001 .. TL-GAME-050)
 * - 150 Science Activities (TL-ACT-001 .. TL-ACT-150)
 * - 50 Science Assessments (TL-ASMT-001 .. TL-ASMT-050)
 */
export function getBuiltInTemplateCatalog(): EducationalTemplate[] {
  if (cachedCatalog) return cachedCatalog;

  const templates: EducationalTemplate[] = [];
  const diagramStyles: VisualStyle[] = [
    'realistic-scientific',
    'vector-infographic',
    'watercolor',
    '3d-educational',
    'colorful-sketchnote',
  ];
  const diagramPalettes: ColorPalette[] = [
    'sage-botanical',
    'sky-ocean-stem',
    'academic-navy-ochre',
    'high-contrast-accessible',
    'pastel-classroom',
  ];

  // 1. 200 Scientific Visual Diagrams
  let diagIndex = 1;
  for (const blueprint of DIAGRAM_BLUEPRINTS) {
    for (const topic of blueprint.topics) {
      const style = diagramStyles[(diagIndex - 1) % diagramStyles.length];
      const palette = diagramPalettes[(diagIndex - 1) % diagramPalettes.length];
      templates.push(
        createTemplate({
          id: `TL-DIAG-${String(diagIndex).padStart(3, '0')}`,
          title: topic,
          category: 'scientific-diagrams',
          subject: blueprint.subject,
          topic,
          curriculum: blueprint.curriculum,
          gradeLevel: blueprint.gradeLevel,
          studentAge: blueprint.studentAge,
          resourceType: 'scientific-diagram',
          visualStyle: style,
          colorPalette: palette,
          pageDimension: 'A4',
          orientation: diagIndex % 2 === 0 ? 'portrait' : 'landscape',
          complexity: diagIndex % 4 === 0 ? 'honors-advanced' : 'standard',
          pageCount: 2,
          objectives: blueprint.objectiveTemplate(topic),
        })
      );
      diagIndex += 1;
    }
  }

  // 2. 50 Science Quizzes
  QUIZ_TOPICS.forEach((item, idx) => {
    const num = idx + 1;
    templates.push(
      createTemplate({
        id: `TL-QUIZ-${String(num).padStart(3, '0')}`,
        title: item.topic,
        category: 'science-quizzes',
        subject: item.subject,
        topic: item.topic,
        curriculum: 'NGSS Formative Assessment Standards',
        gradeLevel: item.grade,
        studentAge: item.age,
        resourceType: 'quiz',
        visualStyle: num % 2 === 0 ? 'printable-bw-worksheet' : 'vector-infographic',
        colorPalette: num % 2 === 0 ? 'ink-saver-monochrome' : 'academic-navy-ochre',
        pageDimension: 'A4',
        orientation: 'portrait',
        complexity: num % 3 === 0 ? 'foundational' : 'standard',
        pageCount: 2,
        objectives: [
          `Recall essential scientific terminology for ${item.topic}.`,
          `Analyze conceptual scenarios and diagrams related to ${item.topic}.`,
          `Justify answers using evidence-based scientific reasoning.`,
        ],
      })
    );
  });

  // 3. 50 Educational Games
  GAME_TOPICS.forEach((item, idx) => {
    const num = idx + 1;
    templates.push(
      createTemplate({
        id: `TL-GAME-${String(num).padStart(3, '0')}`,
        title: item.topic,
        category: 'educational-games',
        subject: item.subject,
        topic: item.topic,
        curriculum: 'NGSS Collaborative Classroom STEM',
        gradeLevel: item.grade,
        studentAge: item.age,
        resourceType: 'science-game',
        visualStyle: num % 2 === 0 ? 'pastel-doodle' : 'colorful-sketchnote',
        colorPalette: num % 2 === 0 ? 'pastel-classroom' : 'lavender-notebook',
        pageDimension: 'US-Letter',
        orientation: 'landscape',
        complexity: 'standard',
        pageCount: 4,
        objectives: [
          `Reinforce core ${item.subject} vocabulary through collaborative gameplay.`,
          `Apply scientific rules and cause-and-effect reasoning during ${item.topic}.`,
          `Communicate evidence-based choices with peers in small-group rounds.`,
        ],
      })
    );
  });

  // 4. 150 Science Activities
  let actIndex = 1;
  for (const group of ACTIVITY_THEMES) {
    for (const topic of group.topics) {
      templates.push(
        createTemplate({
          id: `TL-ACT-${String(actIndex).padStart(3, '0')}`,
          title: topic,
          category: 'science-activities',
          subject: group.subject,
          topic,
          curriculum: 'NGSS 3D Science & Engineering Practices',
          gradeLevel: group.grade,
          studentAge: group.age,
          resourceType: 'stem-activity',
          visualStyle: actIndex % 3 === 0 ? 'printable-bw-worksheet' : 'pastel-doodle',
          colorPalette: actIndex % 3 === 0 ? 'ink-saver-monochrome' : 'sky-ocean-stem',
          pageDimension: 'A4',
          orientation: 'portrait',
          complexity: actIndex % 5 === 0 ? 'ell-differentiated' : 'standard',
          pageCount: 3,
          objectives: [
            `Formulate a testable hypothesis and follow safe procedures for ${topic}.`,
            `Record quantitative or qualitative observations accurately during ${topic}.`,
            `Analyze collected evidence to draw conclusions aligned with scientific principles.`,
          ],
        })
      );
      actIndex += 1;
    }
  }

  // 5. 50 Science Assessments
  ASSESSMENT_TOPICS.forEach((item, idx) => {
    const num = idx + 1;
    templates.push(
      createTemplate({
        id: `TL-ASMT-${String(num).padStart(3, '0')}`,
        title: item.topic,
        category: 'science-assessments',
        subject: item.subject,
        topic: item.topic,
        curriculum: 'NGSS Summative & CER Rubric Framework',
        gradeLevel: item.grade,
        studentAge: item.age,
        resourceType: 'assessment',
        visualStyle: 'printable-bw-worksheet',
        colorPalette: 'ink-saver-monochrome',
        pageDimension: 'A4',
        orientation: 'portrait',
        complexity: num % 4 === 0 ? 'honors-advanced' : 'standard',
        pageCount: 4,
        objectives: [
          `Demonstrate comprehensive mastery of unit concepts in ${item.topic}.`,
          `Construct a Claim-Evidence-Reasoning response using authentic data.`,
          `Evaluate models and real-world applications against rubric criteria.`,
        ],
      })
    );
  });

  cachedCatalog = templates;
  return templates;
}

const ImportCatalogPayloadSchema = z.union([
  z.array(EducationalTemplateSchema),
  z.object({
    templates: z.array(EducationalTemplateSchema),
  }),
]);

export function parseImportedTemplatesJson(
  rawJson: string,
  existingIds: Set<string>
): {
  imported: EducationalTemplate[];
  skippedDuplicates: string[];
  error?: string;
} {
  try {
    const parsed = JSON.parse(rawJson);
    const validated = ImportCatalogPayloadSchema.safeParse(parsed);
    if (!validated.success) {
      return {
        imported: [],
        skippedDuplicates: [],
        error: `Validation failed: ${validated.error.issues[0]?.path.join('.') || 'root'} — ${validated.error.issues[0]?.message}`,
      };
    }

    const list = Array.isArray(validated.data) ? validated.data : validated.data.templates;
    const imported: EducationalTemplate[] = [];
    const skippedDuplicates: string[] = [];
    const seen = new Set(existingIds);

    for (const tpl of list) {
      if (seen.has(tpl.id)) {
        skippedDuplicates.push(tpl.id);
      } else {
        seen.add(tpl.id);
        imported.push({ ...tpl, isCustom: true });
      }
    }

    return { imported, skippedDuplicates };
  } catch (err) {
    return {
      imported: [],
      skippedDuplicates: [],
      error: err instanceof Error ? err.message : 'Invalid JSON syntax',
    };
  }
}
