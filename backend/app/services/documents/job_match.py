import re
from typing import List, Dict, Any
from app.services.embeddings.service import embedding_service
from app.services.nlp.pipeline import nlp_pipeline

class JobMatchAnalyzer:
    """
    AI Job Match Analyzer comparing Resumes against Job Descriptions.
    Uses semantic vector embeddings + keyword extraction to compute match scores,
    identified skills, missing skills, and experience alignment.
    """

    KNOWN_TECH_SKILLS = [
        "python", "java", "spring boot", "react", "typescript", "javascript", "fastapi",
        "docker", "kubernetes", "sql", "postgresql", "faiss", "rag", "llm", "ollama",
        "pytorch", "whisper", "nlp", "html", "css", "tailwind", "git", "aws", "gcp", "azure",
        "microservices", "rest api", "websockets", "ci/cd", "redis", "mongodb"
    ]

    def analyze_match(self, resume_text: str, job_text: str) -> Dict[str, Any]:
        # 1. Semantic Embedding Similarity
        emb_resume = embedding_service.generate_embedding(resume_text)
        emb_job = embedding_service.generate_embedding(job_text)
        cosine_sim = embedding_service.calculate_similarity(emb_resume, emb_job)
        
        # 2. Skill Extraction
        resume_lower = resume_text.lower()
        job_lower = job_text.lower()

        resume_skills = set([skill for skill in self.KNOWN_TECH_SKILLS if skill in resume_lower])
        job_skills = set([skill for skill in self.KNOWN_TECH_SKILLS if skill in job_lower])

        matching_skills = sorted(list(resume_skills.intersection(job_skills)))
        missing_skills = sorted(list(job_skills.difference(resume_skills)))

        # 3. Overall Match Score Formula
        skill_score = (len(matching_skills) / len(job_skills)) if len(job_skills) > 0 else 0.8
        overall_score = round(((cosine_sim * 0.5) + (skill_score * 0.5)) * 100, 1)
        overall_score = min(max(overall_score, 10.0), 99.5)

        # 4. Experience & Recommendations
        recommendations = []
        if missing_skills:
            recommendations.append(f"Consider adding experience or projects involving: {', '.join(missing_skills[:4])}.")
        if overall_score >= 80:
            recommendations.append("Strong technical alignment detected with key job requirements.")
        else:
            recommendations.append("Tailor bullet points in the resume to highlight core framework skills requested in the job description.")

        return {
            "overall_score": overall_score,
            "technical_skills_match": matching_skills if matching_skills else ["general software development"],
            "missing_skills": missing_skills if missing_skills else ["None identified"],
            "experience_match_summary": f"Resume matches {len(matching_skills)} of {len(job_skills)} key technical skill requirements with {round(cosine_sim*100, 1)}% semantic context similarity.",
            "recommendations": recommendations
        }

job_match_analyzer = JobMatchAnalyzer()
