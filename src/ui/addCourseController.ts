import type { CourseData } from "../client/api";
import { addCourse } from "../client/api";
import { requireElement } from "../dom";

export class AddCourseController {
	private readonly code: HTMLInputElement = requireElement<HTMLInputElement>("#add-code");

	private readonly name: HTMLInputElement = requireElement<HTMLInputElement>("#add-name");

	private readonly workload: HTMLInputElement = requireElement<HTMLInputElement>("#add-workload");

	private readonly groupWork: HTMLInputElement = requireElement<HTMLInputElement>("#add-groupwork");

	private readonly final: HTMLInputElement = requireElement<HTMLInputElement>("#add-final");

	private readonly attendance: HTMLInputElement = requireElement<HTMLInputElement>("#add-attendance");

	private readonly term: HTMLSelectElement = requireElement<HTMLSelectElement>("#add-term");

	private readonly button: HTMLButtonElement = requireElement<HTMLButtonElement>("#add-button");

	private readonly message: HTMLParagraphElement = requireElement<HTMLParagraphElement>("#add-message");

	public constructor() {
		this.button.addEventListener("click", async () => {
			await this.submitCourse();
		});
	}

	private async submitCourse(): Promise<void> {
		const code = this.code.value.trim();
		const name = this.name.value.trim();
		const term = this.term.value;

		if (code === "" || name === "") {
			this.message.textContent = "Please enter a course code and name";
			return;
		}

		if (term !== "TERM1" && term !== "TERM2") {
			this.message.textContent = "Invalid term";
			return;
		}

		const course: CourseData = {
			code: code,
			name: name,
			workload: Number(this.workload.value),
			groupWork: Number(this.groupWork.value),
			hasFinalExam: this.final.checked,
			mandatoryAttendance: this.attendance.checked,
			term: term,
		};

		const res = await addCourse(course);

		if (res.ok === true) {
			this.message.textContent = res.value;
		} else {
			this.message.textContent = "Error: " + res.error;
		}
	}
}
