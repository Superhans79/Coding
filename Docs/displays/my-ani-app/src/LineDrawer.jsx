import { useState } from "react";

export default function LineDrawer() {
  const [message, setMessage] = useState("");
  const [completed, setCompleted] = useState([]);
  const [activeStep, setActiveStep] = useState(null);
  const [dotPos, setDotPos] = useState({ x: 175, y: 40 });
  const [checkpoints, setCheckpoints] = useState([]);
  const [waitingForDecision, setWaitingForDecision] = useState(false);
  const [currentPoints, setCurrentPoints] = useState([]);
  

  const lineX = 175;

  const journeys = {
    login: [
      { label: "Login", tooltip: "User logs in", message: "Logging in..." },
      { label: "Verify Email", tooltip: "Email verification step", message: "Verifying email..." },
      { label: "Set Profile", tooltip: "Saving user profile", message: "Saving profile..." }
    ],
    approval: [
      { label: "Submit", tooltip: "Submit for approval", message: "Submitting..." },
      { label: "Review", tooltip: "Manager reviewing", message: "Reviewing..." }
    ]
  };

  const branchFlows = {
    approved: [
      { label: "Approved", tooltip: "Request approved", message: "Approved!" },
      { label: "Processing", tooltip: "Processing order", message: "Processing order..." },
      { label: "Completed", tooltip: "All done", message: "All done!" }
    ],
    rejected: [
      { label: "Rejected", tooltip: "Request rejected", message: "Rejected" },
      { label: "Fix Issues", tooltip: "Fix required issues", message: "Please fix issues" },
      { label: "Resubmit", tooltip: "Try again", message: "Try again" }
    ]
  };

  const easeInOut = (t) =>
    t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;

  // 🚀 Start journey
  const startAnimation = (type) => {
    const selected = journeys[type];

    const allStages = [
      { label: "Start", tooltip: "Starting journey", message: "Starting..." },
      ...selected
    ];

    const startY = 60;
    const gap = 60;

    const points = allStages.map((s, i) => ({
      x: lineX,
      y: startY + i * gap,
      ...s
    }));

    setCheckpoints(points);
    setCurrentPoints(points);
    setWaitingForDecision(false);

    // ✅ initialise only (no animation)
    setCompleted([0]);
    setActiveStep(0);
    setDotPos(points[0]);
    setMessage(points[0].message);
  };

  // 🔥 CLICK HANDLER (core change)
  const handleStepClick = (index) => {
    if (index > completed.length) return;

    const start = dotPos;
    const target = checkpoints[index];

    let startTime = null;
    const duration = 400;

    const animate = (timestamp) => {
      if (!startTime) startTime = timestamp;
      const elapsed = timestamp - startTime;

      const raw = Math.min(elapsed / duration, 1);
      const t = easeInOut(raw);

      const newX = start.x + (target.x - start.x) * t;
      const newY = start.y + (target.y - start.y) * t;

      setDotPos({ x: newX, y: newY });

      if (raw < 1) {
        requestAnimationFrame(animate);
      } else {
        setDotPos(target);
        setActiveStep(index);
        setMessage(target.message);

        if (!completed.includes(index)) {
          setCompleted((prev) => [...prev, index]);
        }

        if (target.label === "Review") {
          setWaitingForDecision(true);
        }
      }
    };

    requestAnimationFrame(animate);
  };

  const goToNextStep = () => {
  const nextIndex = activeStep + 1;
  if (nextIndex < checkpoints.length) {
    handleStepClick(nextIndex);
  }
};

const goToPrevStep = () => {
  const prevIndex = activeStep - 1;
  if (prevIndex >= 0) {
    handleStepClick(prevIndex);
  }
};

  // 🔀 Continue after decision
  const continueAfterDecision = (choice) => {
    const offset = 120;
    const startPoint = currentPoints[currentPoints.length - 1];
    const flow = branchFlows[choice];

    const newPoints = flow.map((step, i) => ({
      x: choice === "approved" ? lineX + offset : lineX - offset,
      y: startPoint.y + (i + 1) * 70,
      ...step
    }));

    const updated = [...currentPoints, ...newPoints];

    setCheckpoints(updated);
    setCurrentPoints(updated);
    setWaitingForDecision(false);
  };
  const progress =
  checkpoints.length > 1
    ? (activeStep / (checkpoints.length - 1)) * 100
    : 0;
  return (
    <div className="min-h-screen bg-gray-100 flex flex-col items-center justify-center p-6">
      <div className="bg-white rounded-2xl shadow-xl p-6 w-[750px] border border-gray-100">
        <h2 className="text-lg font-semibold mb-4">Journey Tracker</h2>
      {/* Progress Bar */}
<div className="mb-4">
  <div className="w-full h-2 bg-gray-200 rounded-full overflow-hidden">
    <div
      className="h-full bg-gradient-to-r from-blue-400 to-blue-600 transition-all duration-300"
      style={{ width: `${progress}%` }}
    />
  </div>
      {/* Current Step Name */}
  <div className="text-sm text-gray-600 mb-2">
  {activeStep !== null && checkpoints[activeStep]?.label}
</div>

  <div className="text-xs text-gray-500 mt-1 text-right">
    {Math.round(progress)}%
  </div>
</div>
        {/* Buttons */}
        <div className="flex gap-2 mb-4">
          {Object.keys(journeys).map((key) => (
            <button
              key={key}
              onClick={() => startAnimation(key)}
              className="px-3 py-1 bg-blue-500 text-white rounded"
            >
              {key}
            </button>
          ))}
        </div>

        {/* Canvas */}
        <div className="relative">
          <svg width="700" height="500">

            {/* MAIN LINE */}
            <line
  x1={lineX}
  y1="40"
  x2={lineX}
  y2="300"
  stroke="#d1d5db"
  strokeWidth="3"
/>

            {/* BRANCH LINES */}
            {checkpoints.map((p, i) => {
              if (i === 0) return null;
              const prev = checkpoints[i - 1];

              return (
                <line
  key={i}
  x1={prev.x}
  y1={prev.y}
  x2={p.x}
  y2={p.y}
  stroke={completed.includes(i) ? "#3b82f6" : "#d1d5db"}
  strokeWidth="2"
/>
              );
            })}

            {/* Dot */}
            <circle
  cx={dotPos.x}
  cy={dotPos.y}
  r="6"
  fill="#ef4444"
  className="transition-all duration-300"
/>

            {/* Points (CLICKABLE) */}
            {checkpoints.map((p, i) => {
              const isCompleted = completed.includes(i);
              const isActive = i === activeStep;

              return (
                <circle
                  key={i}
                  cx={p.x}
                  cy={p.y}
                  r={isActive ? 10 : 6}
                  onClick={() => handleStepClick(i)}
                  className="cursor-pointer hover:opacity-80 transition"
                  fill={
                    isCompleted
                      ? "#22c55e"
                      : isActive
                      ? "#f59e0b"
                      : "#9ca3af"
                  }
                />
              );
            })}

            {/* Labels (also clickable) */}
            {checkpoints.map((p, i) => (
              <text
                key={i}
                x={p.x + 12}
                y={p.y + 4}
                onClick={() => handleStepClick(i)}
                className="text-xs fill-gray-700 cursor-pointer"
              >
                {p.label}
              </text>
            ))}
          </svg>

          {/* Tooltip */}
{activeStep !== null && checkpoints[activeStep] && (
  <div
className="absolute bg-white border border-gray-200 shadow-xl rounded-xl p-4 w-64 transition-all duration-300 ease-out"    
style={{
  left: dotPos.x + 20,
  top: dotPos.y - 20,
  transform: "scale(1)",
  opacity: 1
}}
  >
    {/* Title */}
    <div className="text-sm font-semibold text-gray-800 mb-1">
      {checkpoints[activeStep].label}
    </div>

    {/* Tooltip text */}
    <div className="text-xs text-gray-600 mb-3">
      {checkpoints[activeStep].tooltip}
    </div>

    {/* Controls */}
    <div className="flex justify-between">
      <button
        onClick={goToPrevStep}
        disabled={activeStep === 0}
        className="text-xs px-2 py-1 rounded bg-gray-100 disabled:opacity-30"
      >
        Back
      </button>

      <button
        onClick={goToNextStep}
        disabled={activeStep === checkpoints.length - 1}
        className="text-xs px-2 py-1 rounded bg-blue-500 text-white disabled:opacity-30"
      >
        Next
      </button>
    </div>

    {/* Arrow */}
    <div className="absolute -left-2 top-4 w-3 h-3 bg-white border-l border-b border-gray-200 rotate-45"></div>
  </div>
)}
        </div>

        {/* Decision */}
        {waitingForDecision && (
          <div className="flex justify-center gap-4 mt-4">
            <button
              onClick={() => continueAfterDecision("approved")}
              className="px-4 py-2 bg-green-500 text-white rounded-lg"
            >
              Approve
            </button>
            <button
              onClick={() => continueAfterDecision("rejected")}
              className="px-4 py-2 bg-red-500 text-white rounded-lg"
            >
              Reject
            </button>
          </div>
        )}

        <div className="mt-4 text-center text-sm">{message}</div>
      </div>
    </div>

  );

}