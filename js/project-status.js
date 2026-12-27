const DEVELOPMENT_STAGES = {
    spark: {
        label: "قيد الإطلاق",
        name: "مرحلة الشرارة",
        description: "تتبلور الفكرة وتُبنى ملامح المشروع الأساسية."
    },
    launch: {
        label: "يعمل",
        name: "مرحلة الإطلاق",
        description: "يعمل الإصدار الأول حاليًا، ويجري التحقق من جاهزيته للنشر."
    },
    scale: {
        label: "قيد التوسع",
        name: "مرحلة التوسّع",
        description: "يُوسَّع نطاق المشروع وتُحسَّن التجربة بناءً على الاستخدام."
    }
};

export function getProjectStatusStageKey(project) {
    if (Object.hasOwn(DEVELOPMENT_STAGES, project?.developmentStage)) return project.developmentStage;
    return "launch";
}

export function getProjectStatusLabel(project) {
    return DEVELOPMENT_STAGES[getProjectStatusStageKey(project)].label;
}

export function getProjectStatusTooltipId(project, location) {
    if (!Object.hasOwn(DEVELOPMENT_STAGES, project?.developmentStage)) return "";

    const projectId = String(project.id || "project").replace(/[^a-zA-Z0-9_-]/g, "-");
    const surface = location === "details" ? "details" : "card";
    return `project-status-tooltip-${surface}-${projectId || "project"}`;
}

export function renderProjectStatusContent(project, location) {
    const stage = DEVELOPMENT_STAGES[getProjectStatusStageKey(project)];
    const label = `<span class="project-status-label">${stage.label}</span>`;
    if (!Object.hasOwn(DEVELOPMENT_STAGES, project?.developmentStage)) return label;

    const tooltipId = getProjectStatusTooltipId(project, location);
    return `${label}<span class="project-status-stage" id="${tooltipId}" role="tooltip"><span class="project-status-stage-name">${stage.name}</span><span class="project-status-stage-description">${stage.description}</span></span>`;
}