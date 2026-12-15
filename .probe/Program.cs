using InterviewForge.Application.Import;
var matrix=SkillMatrixParser.Parse(File.ReadAllText("data/dotnet_10_year_technology_skill_matrix.md"));
foreach(var file in new[]{".probe/legacy.md","data/dotnet_10_year_interview_question_bank.md"}){
var t=QuestionBankParser.Parse(File.ReadAllText(file)).Single(t=>t.TopicId=="rapid-fire");
Console.WriteLine(TopicClassifier.Classify(t,matrix));
}