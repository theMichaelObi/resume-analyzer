import { useState, type FormEvent } from 'react'
import FileUploader from '~/components/FileUploader';
import Navbar from '~/components/Navbar'
import { usePuterStore } from '~/lib/puter';
import { useNavigate } from "react-router";
import { convertPdfToImage } from '~/lib/pdf2img';
import { generateUUID } from '~/lib/utils';
import { prepareInstructions } from '~/constants/index';

const Upload = () => {
    const { auth, isLoading, fs, ai, kv} = usePuterStore();
    const navigate = useNavigate();
    const [isProcessing, setIsProcessing] = useState(false);
    const [statusText, setStatusText] = useState("");
    const [file, setFile] = useState<File | null>(null);

    const handleFileUplaod = (file: File | null) => {
        setFile(file);
    }

    const handleAnalyzer = async({companyName, jobTitle, jobDescription, file}: {companyName: string, jobTitle: string, jobDescription: string, file: File}) => {
        setIsProcessing(true);
        setStatusText("Uplaoding your resume...");

        const uploadedFile = await fs.upload([file]);
        if (!uploadedFile) return setStatusText("ERROR: Failed to upload your file. Please try again.");

        setStatusText("Converting to image...");
        const imageFile = await convertPdfToImage(file);
        if (!imageFile.file) return setStatusText("ERROR: Failed to convert your file to image. Please try again.");

        setStatusText("Uploading your image...");
        const uploadedImage = await fs.upload([imageFile.file]);
        if (!uploadedImage) return setStatusText("ERROR: Failed to upload your image. Please try again.");

        setStatusText("Preparing data...");
        const uuid = generateUUID();
        const data = {
            id: uuid,
            resumePath: uploadedFile.path,
            imagePath: uploadedImage.path,
            companyName,
            jobTitle,
            jobDescription,
            feedback: "",
        }
        await kv.set(`resume:${uuid}`, JSON.stringify(data));

        setStatusText("Analyzing your resume...");

        const feedback = await ai.feedback(
            uploadedFile.path,
            prepareInstructions({ jobTitle, jobDescription }),
        );
        if (!feedback) return setStatusText("ERROR: Failed to analyze your resume. Please try again.");

        const feedbackText = typeof feedback.message.content === "string" ? feedback.message.content : feedback.message.content[0].text;
        data.feedback = JSON.parse(feedbackText);
        await kv.set(`resume:${uuid}`, JSON.stringify(data));

        setStatusText("Analysis Complete, redirecting...");
        console.log(data);
        navigate(`/resume/${uuid}`);
    }

    const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        const form = e.currentTarget.closest("form");
        if (!form) return;
        const formData = new FormData(form);

        const companyName = formData.get("company-name") as string;
        const jobTitle = formData.get("job-title") as string;
        const jobDescription = formData.get("job-description") as string;

        if (!file) return;

        handleAnalyzer({companyName, jobTitle, jobDescription, file});

    }

  return (
    <main className="bg-[url('/images/bg-main.svg')] bg-cover">
      <Navbar />
      <section className="main-section">
        <div className="page-heading py-16">
            <h1 className="">Smart feedback for your dream job</h1>
            {isProcessing ? (
                <>
                    <h2>{statusText}</h2>
                    <img src="/images/resume-scan.gif" className="w-full"/>
                </>
            ) : (
                <h2>Drop your resume here for an ATS score</h2>
            )}
            {!isProcessing && (
                <form id="upload-form" onSubmit={handleSubmit} className="flex flex-col gap-4 mt-8">
                    <div className="form-div">
                        <label htmlFor="company-name">Company Name</label>
                        <input type="text" name="company-name"  placeholder="Company Name" id="company-name" />
                    </div>
                    <div className="form-div">
                        <label htmlFor="job-title">Job Title</label>
                        <input type="text" name="job-title"  placeholder="Job Title" id="job-title" />
                    </div>
                    <div className="form-div">
                        <label htmlFor="job-description">Job Description</label>
                        <textarea rows={5} name="job-description"  placeholder="Job Description" id="job-description" />
                    </div>
                    <div className="form-div">
                        <label htmlFor="uplaoder">Upload Resume</label>
                        <FileUploader onFileSelect={handleFileUplaod} />
                    </div>

                    <button type="submit" className="primary-button">Analyze Resume</button>
                </form>
            )}
        </div>
      </section>
    </main>
  )
}

export default Upload