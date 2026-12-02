// components/quiz/Quiz.tsx
'use client';

import { useEffect, useRef, useState } from "react";
import QuizContent from './QuizContent';
import QuizNavigation from './QuizNavigation';
import QuizProgress from './QuizProgress';
import SubdomainProgress from './SubdomainProgress';
import { Question, UserAnswer } from './types';

type QuizProps = {
    questions: Question[];
    quizKey: string;
};

// Pure helper, lives outside the component so effects don't depend on it
const findFirstUnanswered = (questions: Question[], answers: UserAnswer[]): number => {
    const index = questions.findIndex(
        (q) => !answers.some((ans) => ans.question === q.question)
    );
    // If all questions are answered, return the last index
    return index === -1 ? questions.length - 1 : index;
};

const Quiz: React.FC<QuizProps> = ({ questions, quizKey }) => {
    const LOCAL_STORAGE_KEY = `${quizKey}QuizAnswers`;

    // --- Real state ---
    const [userAnswers, setUserAnswers] = useState<UserAnswer[]>([]);
    const [currentQuestion, setCurrentQuestion] = useState<number>(0);
    const [showScore, setShowScore] = useState<boolean>(false);
    const [isDropdownOpen, setIisDropdownOpen] = useState<boolean>(false);

    const settingsRef = useRef<HTMLDivElement>(null);
    const dropdownRef = useRef<HTMLDivElement>(null);

    // --- Derived values (no state, no effects) ---
    const totalQuestions = questions.length;
    const currentQ = questions[currentQuestion];
    const currentSubDomain = currentQ.subDomain;
    const currentCriticalTopic = currentQ.criticalTopic;

    const currentAnswer = userAnswers.find((ans) => ans.question === currentQ.question);
    const selectedOption = currentAnswer?.selectedOption ?? '';
    const showExplanation = currentAnswer !== undefined;

    const score = userAnswers.filter((ans) => ans.isCorrect).length;

    const questionsInSubDomain = questions.filter((q) => q.subDomain === currentSubDomain).length;
    const answeredInSubDomain = userAnswers.filter(
        (ans) => questions.find((q) => q.question === ans.question)?.subDomain === currentSubDomain
    ).length;
    const subdomainProgress = Math.round((answeredInSubDomain / questionsInSubDomain) * 100);

    const calculatePercentageComplete = (): number =>
        Math.round((userAnswers.length / totalQuestions) * 100);

    // Load saved answers from localStorage on mount.
    // This is a legitimate sync with an external system, and it has to run
    // after hydration so server and client HTML match, so it stays an effect.
    useEffect(() => {
        const storedAnswers = localStorage.getItem(LOCAL_STORAGE_KEY);
        if (!storedAnswers) return;

        try {
            const parsedAnswers: UserAnswer[] = JSON.parse(storedAnswers);
            // eslint-disable-next-line react-hooks/set-state-in-effect
            setUserAnswers(parsedAnswers);
            setCurrentQuestion(findFirstUnanswered(questions, parsedAnswers));
        } catch (error) {
            console.error('Failed to parse stored answers:', error);
        }
    }, [LOCAL_STORAGE_KEY, questions]);

    // Close dropdown when clicking outside
    useEffect(() => {
        const handleClickOutside = (event: MouseEvent) => {
            if (
                dropdownRef.current &&
                !dropdownRef.current.contains(event.target as Node) &&
                settingsRef.current &&
                !settingsRef.current.contains(event.target as Node)
            ) {
                setIisDropdownOpen(false);
            }
        };

        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, []);

    // --- Handlers ---
    const handleOptionSelect = (option: string) => {
        if (currentAnswer) return; // Already answered, prevent re-selection

        const updatedAnswers: UserAnswer[] = [
            ...userAnswers,
            {
                question: currentQ.question,
                selectedOption: option || 'No Answer',
                isCorrect: option === currentQ.answer,
            },
        ];

        setUserAnswers(updatedAnswers);
        localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(updatedAnswers));
    };

    const handleNextQuestion = () => {
        if (currentQuestion + 1 < totalQuestions) {
            setCurrentQuestion(currentQuestion + 1);
        } else {
            setShowScore(true);
        }
    };

    const handlePrevQuestion = () => {
        if (currentQuestion > 0) {
            setCurrentQuestion(currentQuestion - 1);
        }
    };

    const handleProgressBarClick = (index: number) => {
        setCurrentQuestion(index);
    };

    const handleRestartQuiz = () => {
        setCurrentQuestion(0);
        setShowScore(false);
        setUserAnswers([]);
        localStorage.removeItem(LOCAL_STORAGE_KEY);
        setIisDropdownOpen(false);
    };

    const handleGoToFirstUnanswered = () => {
        if (userAnswers.length === totalQuestions) {
            // TODO: Replace alert with toast notifications
            alert('All questions have been answered!');
        } else {
            setCurrentQuestion(findFirstUnanswered(questions, userAnswers));
        }
        setIisDropdownOpen(false);
    };

    const toggleDropdown = () => setIisDropdownOpen((prev) => !prev);

    return (
        <div className='flex flex-col py-2 items-center justify-center transition-colors duration-500'>
            <QuizNavigation
                currentQuestion={currentQuestion}
                handlePrevQuestion={handlePrevQuestion}
                handleNextQuestion={handleNextQuestion}
                selectedOption={selectedOption}
                totalQuestions={totalQuestions}
                handleRestartQuiz={handleRestartQuiz}
                handleGoToFirstUnanswered={handleGoToFirstUnanswered}
                toggleDropdown={toggleDropdown}
                isDropdownOpen={isDropdownOpen}
                settingsRef={settingsRef}
                dropdownRef={dropdownRef}
            />

            <SubdomainProgress
                currentSubDomain={currentSubDomain}
                currentCriticalTopic={currentCriticalTopic}
                subDomainProgress={subdomainProgress}
            />

            <QuizProgress
                userAnswers={userAnswers}
                currentQuestion={currentQuestion}
                questions={questions}
                handleProgressBarClick={handleProgressBarClick}
                totalQuestions={totalQuestions}
                calculatePercentageComplete={calculatePercentageComplete}
            />

            <QuizContent
                showScore={showScore}
                score={score}
                totalQuestions={totalQuestions}
                questions={questions}
                currentQuestion={currentQuestion}
                handleOptionSelect={handleOptionSelect}
                handleNextQuestion={handleNextQuestion}
                selectedOption={selectedOption}
                showExplanation={showExplanation}
                handleRestartQuiz={handleRestartQuiz}
            />
        </div>
    );
};

export default Quiz;