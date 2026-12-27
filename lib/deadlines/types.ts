/** An open, dated milestone on one of the student's projects. */
export interface Deadline {
  id: string;
  title: string;
  due_on: string;
  project_id: string;
  project_title: string;
}
