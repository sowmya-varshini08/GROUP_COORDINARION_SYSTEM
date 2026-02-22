exports.getAISuggestion = async (req, res) => {
    const { type } = req.query; // e.g., 'productivity', 'deadline', 'workload'

    let suggestion = "";

    switch (type) {
        case 'productivity':
            suggestion = "High priority tasks should be completed first. Consider splitting large tasks into smaller milestones for better focus.";
            break;
        case 'deadline':
            suggestion = "Identify tasks due in the next 48 hours and allocate 2-hour deep work blocks for each. Use Pomodoro technique to maintain pace.";
            break;
        case 'workload':
            suggestion = "Evaluate current active tasks. If you have more than 5 in progress, prioritize finishing one before starting another to avoid context switching costs.";
            break;
        default:
            suggestion = "Keep clear communication with your team and update your task status regularly to improve organizational visibility.";
    }

    res.json({
        suggestion,
        timestamp: new Date()
    });
};
