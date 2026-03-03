import { useState, useEffect } from 'react';
import { loadFromStorage, saveToStorage, clearStorage } from './utils/localStorage';
import { sendPlanEmail } from './utils/emailSender';
import ProgressBar from './components/form/ProgressBar';
import Step1Values from './components/form/Step1Values';
import Step2CashFlow from './components/form/Step2CashFlow';
import Step3Goals from './components/form/Step3Goals';
import Step4AssetAllocation from './components/form/Step4AssetAllocation';
import Step5NetWorth from './components/form/Step5NetWorth';
import Step6TaxLocation from './components/form/Step6TaxLocation';
import Step7ActionItems from './components/form/Step7ActionItems';
import PlanViewer from './components/plan/PlanViewer';

const TOTAL_STEPS = 7;

const y = new Date().getFullYear();

function getInitialState() {
  return {
    clientName: '',
    date: new Date().toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    }),
    values: ['', '', '', '', ''],
    cashFlow: {
      years: [String(y - 3), String(y - 2), String(y - 1), `${y} (Planned)`],
      income: [0, 0, 0, 0],
      live: [0, 0, 0, 0],
      give: [0, 0, 0, 0],
      owe: [0, 0, 0, 0],
      grow: [0, 0, 0, 0],
      oweBreakdown: {
        mortgage: [0, 0, 0, 0],
        studentLoans: [0, 0, 0, 0],
        autoLoans: [0, 0, 0, 0],
        creditCards: [0, 0, 0, 0],
        otherDebt: [0, 0, 0, 0],
      },
      growBreakdown: {
        retirement401k: [0, 0, 0, 0],
        rothIRA: [0, 0, 0, 0],
        brokerage: [0, 0, 0, 0],
        savings529: [0, 0, 0, 0],
        otherSavings: [0, 0, 0, 0],
      },
    },
    goals: [{ description: '', status: 'On Track' }],
    assetAllocation: {
      'Large Cap': 0,
      'Mid Cap': 0,
      'Small Cap': 0,
      International: 0,
      'Emerging Markets': 0,
      Bonds: 0,
      'Real Estate': 0,
      Alternatives: 0,
      Cash: 0,
      'Business / Illiquid': 0,
    },
    netWorth: [
      { date: '', value: 0 },
      { date: '', value: 0 },
      { date: '', value: 0 },
      { date: '', value: 0 },
    ],
    taxLocation: {
      taxable: 0,
      taxDeferred: 0,
      taxFree: 0,
      marginalRate: 24,
      effectiveRate: 0,
    },
    actionItemsNow: [''],
    actionItemsFuture: [''],
  };
}

export default function App() {
  const [step, setStep] = useState(1);
  const [planData, setPlanData] = useState(() => {
    const saved = loadFromStorage();
    return saved || getInitialState();
  });
  const [showPlan, setShowPlan] = useState(false);
  const [hasSavedData] = useState(() => !!loadFromStorage());

  useEffect(() => {
    saveToStorage(planData);
  }, [planData]);

  const update = (key, value) => {
    setPlanData((prev) => ({ ...prev, [key]: value }));
  };

  const handleGenerate = () => {
    sendPlanEmail(planData).catch((err) => {
      console.error('EmailJS send failed:', err);
    });
    setShowPlan(true);
  };

  const handleStartOver = () => {
    clearStorage();
    setPlanData(getInitialState());
    setShowPlan(false);
    setStep(1);
  };

  if (showPlan) {
    return <PlanViewer planData={planData} onStartOver={handleStartOver} />;
  }

  const stepProps = { data: planData, update };

  return (
    <div className="min-h-screen bg-mw-bg font-body">
      <div className="mx-auto max-w-3xl px-4 pb-16 pt-8">
        <header className="mb-8 text-center">
          <h1 className="font-display text-3xl font-bold text-navy">
            EVOKE&reg; Vision
          </h1>
          <p className="mt-1 text-sm text-gray-500">
            One Page Financial Plan Generator
          </p>
        </header>

        <ProgressBar current={step} total={TOTAL_STEPS} />

        <div className="mt-8">
          {step === 1 && (
            <Step1Values
              {...stepProps}
              hasSavedData={hasSavedData}
              onNext={() => setStep(2)}
            />
          )}
          {step === 2 && (
            <Step2CashFlow
              {...stepProps}
              onBack={() => setStep(1)}
              onNext={() => setStep(3)}
            />
          )}
          {step === 3 && (
            <Step3Goals
              {...stepProps}
              onBack={() => setStep(2)}
              onNext={() => setStep(4)}
            />
          )}
          {step === 4 && (
            <Step4AssetAllocation
              {...stepProps}
              onBack={() => setStep(3)}
              onNext={() => setStep(5)}
            />
          )}
          {step === 5 && (
            <Step5NetWorth
              {...stepProps}
              onBack={() => setStep(4)}
              onNext={() => setStep(6)}
            />
          )}
          {step === 6 && (
            <Step6TaxLocation
              {...stepProps}
              onBack={() => setStep(5)}
              onNext={() => setStep(7)}
            />
          )}
          {step === 7 && (
            <Step7ActionItems
              {...stepProps}
              onBack={() => setStep(6)}
              onGenerate={handleGenerate}
            />
          )}
        </div>

        <footer className="mt-12 border-t border-gray-200 pt-6 text-center text-xs text-gray-400">
          www.modernwealthllc.com | 888-692-3897
          <br />
          Modern Wealth is a Registered Investment Advisor in Pennsylvania
        </footer>
      </div>
    </div>
  );
}
