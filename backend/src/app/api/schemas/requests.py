from typing import Annotated, Literal

from pydantic import BaseModel, ConfigDict, Field, StringConstraints, model_validator


class Strict(BaseModel):
    model_config = ConfigDict(extra="forbid", str_strip_whitespace=True)


EMAIL = r"^[^@\s]+@[^@\s]+\.[^@\s]+$"
WEBSITE = r"^(https?://\S+\.\S+)?$"


class SignIn(BaseModel):
    email: str = Field(max_length=120)
    password: str = Field(max_length=200)


class SignUp(Strict):
    name: str = Field(min_length=2, max_length=80)
    email: str = Field(pattern=EMAIL, max_length=120)
    password: Annotated[str, StringConstraints(strip_whitespace=False, min_length=10, max_length=200)]
    role: Literal["student", "company"] = "student"  # reviewers join by invitation only
    company: str = Field(default="", max_length=80)
    website: str = Field(default="", pattern=WEBSITE, max_length=200)
    invite_token: str = Field(default="", max_length=100)


class DemoEntry(Strict):
    key: str = Field(max_length=20)


class Rename(Strict):
    name: str = Field(min_length=2, max_length=80)


class NewPassword(BaseModel):
    current: str = Field(max_length=200)
    new: str = Field(min_length=10, max_length=200)


class CompanyProfile(Strict):
    name: str = Field(min_length=2, max_length=80)
    website: str = Field(default="", pattern=WEBSITE, max_length=200)
    about: str = Field(default="", max_length=500)


class BriefCheck(Strict):
    brief: str = Field(max_length=3000)


class Verification(Strict):
    status: Literal["verified", "rejected"]
    reason: str = Field(min_length=5, max_length=300)


class NewPaper(Strict):
    title: str = Field(min_length=3, max_length=80)
    brief: str = Field(min_length=20, max_length=3000)
    cities: str = Field(min_length=2, max_length=120)
    mode: Literal["On-site", "Hybrid", "Remote"]
    employment: Literal["Full-time", "Internship", "Part-time", "Contract"]
    salary_min: float = Field(ge=0, le=200)
    salary_max: float = Field(ge=0, le=200)
    openings: int = Field(ge=1, le=500)
    shortlist_size: int = Field(ge=1, le=50)
    minutes: int = Field(ge=20, le=180)
    ai_allowed: bool
    eligibility: Literal["Final-year students and graduates", "Current students", "Graduates only"]

    @model_validator(mode="after")
    def salary_order(self):
        if self.salary_max < self.salary_min:
            raise ValueError("Maximum pay is below minimum pay")
        return self


class Publish(Strict):
    rubric: dict[str, int]
    with_cohort: bool = False


class Apply(Strict):
    name: str = Field(min_length=2, max_length=80)
    email: str = Field(pattern=EMAIL, max_length=120)
    college: str = Field(min_length=2, max_length=120)
    college_tier: Literal["well_known", "other", "unranked"]
    degree: str = Field(min_length=2, max_length=60)
    cgpa: float = Field(ge=0, le=10)


class Code(BaseModel):
    code: str = Field(max_length=40_000)


class Submit(Code):
    explanation: str = Field(default="", max_length=3000)


class Mark(Strict):
    criterion: Literal["quality", "explanation"]
    value: float = Field(ge=0, le=100)
    reason: str = Field(min_length=5, max_length=500)


class Reason(Strict):
    reason: str = Field(min_length=10, max_length=500)


class Decision(Reason):
    decision: Literal["cleared", "inconclusive", "confirmed"]


class Reply(Strict):
    text: str = Field(min_length=5, max_length=1000)


class DisclosureRequest(Strict):
    alias: str
    purpose: str = Field(min_length=5, max_length=200)


class DisclosureAnswer(Strict):
    answer: Literal["granted", "declined", "revoked"]
