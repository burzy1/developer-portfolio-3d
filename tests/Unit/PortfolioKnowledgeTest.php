<?php
namespace Tests\Unit;
use PHPUnit\Framework\TestCase;
use App\Services\PortfolioKnowledge;
class PortfolioKnowledgeTest extends TestCase {
    public static function fixtures(): array {
        return [
            ['title'=>'GradeAxis — Academic Management System','technologies'=>'Python, FastAPI, React, TypeScript, MySQL','text'=>'Academic platform.','url'=>'/projects/gradebook-service','type'=>'project'],
            ['title'=>'CampusSync — Student Management System','technologies'=>'Node.js, Express.js, React, MySQL','text'=>'Campus administration.','url'=>'/projects/student-management-system','type'=>'project'],
            ['title'=>'ScanGrid — Smart QR Platform','technologies'=>'React, TypeScript, Canvas API','text'=>'QR generation and scanning.','url'=>'/projects/qr-code-generator','type'=>'project'],
            ['title'=>'Quizora AI','technologies'=>'Laravel, React, Gemini API (optional)','text'=>'Learning platform.','url'=>'/projects/quiz','type'=>'project'],
            ['title'=>'Multi-Stack Backend Development','text'=>'Python Node.js React experience','technologies'=>'Python, Node.js, React','url'=>'/experience','type'=>'experience'],
            ['title'=>'BS Software Engineering','text'=>'CASE Institute; semester 5; CGPA: 3.4/4','url'=>'/education','type'=>'education'],
            ['title'=>'About','text'=>'Software engineering student with React projects.','url'=>'/about','type'=>'about'],
        ];
    }
    public function test_project_search_matches_technology_without_experience():void {
        $k=new PortfolioKnowledge;$e=self::fixtures();
        $this->assertSame(['GradeAxis — Academic Management System'],array_column($k->search('Which projects use Python?',$e),'title'));
        $this->assertCount(4,$k->search('Which projects use React?',$e));
        $this->assertSame('CampusSync — Student Management System',$k->search('Which projects use NodeJS?',$e)[0]['title']);
        $this->assertSame('Quizora AI',$k->search('Which projects use Gemini AI?',$e)[0]['title']);
        $this->assertSame([], $k->search('Which projects use volcano?',$e));
    }
    public function test_education_and_follow_up_context():void {
        $k=new PortfolioKnowledge;$e=self::fixtures();
        $this->assertSame('education',$k->search('Tell me about education',$e)[0]['type']);
        $this->assertSame('education',$k->search('What is his CGPA?',$e)[0]['type']);
        $this->assertSame('CampusSync — Student Management System',$k->search('And Node.js?',$e,'Which projects use Python?')[0]['title']);
        $this->assertSame('ScanGrid — Smart QR Platform',$k->search('What features does it have?',$e,'Tell me about ScanGrid')[0]['title']);
        $this->assertSame('education',$k->search('Tell me about education',$e,'Tell me about ScanGrid')[0]['type']);
        $this->assertCount(5,$k->search('Which projects use Python?Which projects use React?Tell me about education',$e));
        $this->assertNotNull($k->greeting('Hello!'));
        $this->assertCount(4,$k->search('Show all projects',$e));
    }
}
