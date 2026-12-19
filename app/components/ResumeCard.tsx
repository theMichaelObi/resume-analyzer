import {Link} from "react-router"
import ScoreCircle from "./ScoreCircle"

const ResumeCard = ({resume: {id, companyName, jobTitle, feedback} }: {resume: Resume }) => {
  return (
    <div>
      <Link to={`/resume/${id}`} className="resume-card animate-in fade-in duration-1000">
        <div className="flex flex-col gap-2">
          <h2 className="text-black! font-bold wrap-break-word">{companyName}</h2>
          <h3 className="text-gray-500 text-lg wrap-break-word">{jobTitle}</h3>
        </div>
        <div className="shrink-0">
          <ScoreCircle score={feedback.overallScore} />
        </div>
      </Link>
    </div>
  )
}

export default ResumeCard