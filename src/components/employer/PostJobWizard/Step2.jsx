import React from "react";
import StepBar from "../../common/StepBar";
import FieldLabel from "../../common/FieldLabel";
import WizardInput from "../../common/WizardInput";
import PillGroup from "../../common/PillGroup";
import NavButtons from "../../common/NavButtons";

const URGENCY_OPTIONS = ["Urgent-24hrs", "This week", "Flexible"];

const Step2 = ({ data, onChange, onBack, onNext }) => {
  const canContinue = Boolean(
    Number(data.budget) > 0 &&
    data.urgency &&
    data.location &&
    data.location.trim()
  );

  return (
    <div>
      <StepBar total={3} current={2} />
      <p className="text-sm font-semibold text-[#016EA6] mb-3">Step 2 of 3</p>
      <h1 className="text-3xl font-light text-gray-900 mb-1">What is your budget and timeline?</h1>
      <p className="text-sm text-gray-400 mb-8">Help us match you with pros in your range</p>

      <div className="space-y-7">
        <div>
          <FieldLabel>Budget (₦)</FieldLabel>
          <div className="mt-2">
            <WizardInput
              placeholder="Enter budget amount"
              value={data.budget}
              onChange={(v) => onChange("budget", v)}
              type="number"
            />
          </div>
        </div>

        {/* Urgency */}
        <div>
          <FieldLabel>Urgency</FieldLabel>
          <PillGroup
            options={URGENCY_OPTIONS}
            value={data.urgency}
            onChange={(v) => onChange("urgency", v)}
          />
        </div>

        {/* Location */}
        <div>
          <FieldLabel>Location</FieldLabel>
          <div className="mt-2 max-w-sm">
            <WizardInput
              placeholder="e.g. Port Harcourt, Rivers State"
              value={data.location}
              onChange={(v) => onChange("location", v)}
            />
          </div>
        </div>
      </div>

      <NavButtons onBack={onBack} onContinue={onNext} disableContinue={!canContinue} />
    </div>
  );
};

export default Step2;
