function compareIds(first, second) {
  return first.id.localeCompare(second.id);
}

function compareDates(first, second, direction) {
  const dateDifference =
    (Date.parse(first.publishedAt) - Date.parse(second.publishedAt)) * direction;

  return dateDifference || compareIds(first, second);
}

export function sortJobs(jobs, sortOrder) {
  return [...jobs].sort((first, second) => {
    switch (sortOrder) {
      case "oldest":
        return compareDates(first, second, 1);
      case "title":
        return (
          first.title.localeCompare(second.title) || compareIds(first, second)
        );
      case "salary": {
        const firstSalary = first.salary?.max;
        const secondSalary = second.salary?.max;

        if (firstSalary == null && secondSalary != null) return 1;
        if (firstSalary != null && secondSalary == null) return -1;
        if (firstSalary != null && secondSalary != null) {
          const salaryDifference = secondSalary - firstSalary;
          if (salaryDifference) return salaryDifference;
        }

        return compareDates(first, second, -1);
      }
      case "recent":
      default:
        return compareDates(first, second, -1);
    }
  });
}
