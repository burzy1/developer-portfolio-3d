<?php
namespace App\Services;

use App\Models\Project;
use App\Models\PortfolioContent;
use App\Models\Technology;
use App\Models\Certification;

class PortfolioKnowledge
{
    private const TECH = ['python'=>'Python','fastapi'=>'FastAPI','sqlalchemy'=>'SQLAlchemy','node.js'=>'Node.js','nodejs'=>'Node.js','node js'=>'Node.js','node'=>'Node.js','express.js'=>'Express.js','express'=>'Express.js','react'=>'React','typescript'=>'TypeScript','javascript'=>'JavaScript','laravel'=>'Laravel','php'=>'PHP','mysql'=>'MySQL','sqlite'=>'SQLite','tailwind'=>'Tailwind CSS','tailwind css'=>'Tailwind CSS','inertia'=>'Inertia','inertia.js'=>'Inertia','gemini'=>'Gemini','ai'=>'AI','c++'=>'C++','flutter'=>'Flutter','dart'=>'Dart','github actions'=>'GitHub Actions','playwright'=>'Playwright','pytest'=>'Pytest','phpunit'=>'PHPUnit','vite'=>'Vite','sql'=>'SQL'];

    public function entries(): array
    {
        $entries=[];
        foreach(Project::published()->ordered()->with(['technologies','caseStudy'])->limit(50)->get() as $p){
            // Include technologies explicitly documented in the public case study.
            $architectureTech=[];
            foreach(($p->caseStudy?->architecture??[]) as $section){
                if(is_array($section)&&is_array($section['technologies']??null))$architectureTech=array_merge($architectureTech,array_filter($section['technologies'],'is_string'));
            }
            $tech=$p->technologies->where('is_active',true)->pluck('name')->merge($p->additional_technologies??[])->merge($architectureTech)->unique()->implode(', ');
            $features=[];
            foreach(($p->caseStudy?->features??[]) as $f){
                if(is_string($f)) $features[]=$f;
                elseif(is_array($f)) $features[]=implode(': ',array_filter([$f['title']??'', $f['description']??''], 'is_string'));
            }
            $entries[]=['title'=>$p->title,'technologies'=>$tech,'text'=>$this->clean($p->description).' Technologies: '.$tech.'. Development status: '.$p->development_status.'. '.($features?'Features: '.$this->clean(implode('; ',$features),900):''),'url'=>'/projects/'.$p->slug,'type'=>'project'];
        }
        foreach(PortfolioContent::where('is_active',true)->whereIn('kind',['faqs','services','about','competencies','experience','achievements','resume','learning'])->orderBy('sort_order')->limit(100)->get() as $row){
            $d=$row->data;
            $title=$d['question']??$d['title']??$d['heading']??$d['headline']??'';
            $body=$d['answer']??$d['description']??$d['professionalSummary']??implode(' ', $d['paragraphs']??[]);
            $skills=$d['technologies']??$d['skills']??[];
            if($title && $body)$entries[]=['title'=>$this->clean($title,200),'text'=>$this->clean($body,1600),'technologies'=>implode(', ',array_filter($skills,'is_string')),'url'=>match($row->kind){'faqs','services'=>'/services','competencies'=>'/skills','experience'=>'/experience','achievements'=>'/achievements','resume'=>'/resume','learning'=>'/skills',default=>'/about'},'type'=>$row->kind];
        }
        foreach(app(PortfolioEducationService::class)->getPublicEducation() as $e){
            $text=$e['institution'].'; '.$e['fieldOfStudy'].'; '.($e['startYear']??'').'–'.($e['endYear']??'').'; status: '.$e['status'];
            if(!empty($e['semester']))$text.='; semester '.$e['semester'];
            if(!empty($e['result']))$text.='; '.strtoupper($e['result']['type']).': '.$e['result']['obtained'].'/'.$e['result']['total'];
            $entries[]=['title'=>$e['qualification'],'text'=>$this->clean($text),'url'=>'/education','type'=>'education'];
        }
        foreach(Technology::active()->ordered()->limit(100)->get() as $t){
            $entries[]=['title'=>$t->name,'text'=>$this->clean($t->description??'').' Portfolio skill status: '.$t->status.'.','technologies'=>$t->name,'url'=>'/skills','type'=>'skill'];
        }
        foreach(Certification::active()->ordered()->limit(50)->get() as $c){
            $entries[]=['title'=>$c->title,'text'=>$this->clean('Listed issuer: '.$c->issuer.'. '.($c->description??'').'. Listed issue date: '.($c->issue_date??'unspecified').'. Portfolio listing does not independently verify credentials.'),'url'=>'/certifications','type'=>'certification'];
        }
        foreach(app(PortfolioContentService::class)->publicQuery('blog')->limit(30)->get() as $row){
            $d=$row->data;
            if(!empty($d['title'])&&!empty($d['slug']))$entries[]=['title'=>$this->clean($d['title'],200),'text'=>$this->clean($d['excerpt']??'',1000),'url'=>'/blog/'.$d['slug'],'type'=>'blog'];
        }
        return $entries;
    }

    private function clean(string $s,int $limit=2000):string {return mb_substr(trim(strip_tags($s)),0,$limit);}
    private function has(string $haystack,string $needle):bool {return (bool)preg_match('/(?<![a-z0-9])'.preg_quote($needle,'/').'(?![a-z0-9])/i',$haystack);}
    private function technologies(string $q):array {
        $out=[];
        foreach(self::TECH as $alias=>$name)if($this->has($q,$alias))$out[]=$name;
        if(in_array('Gemini',$out,true))$out=array_diff($out,['AI']);
        return array_values(array_unique($out));
    }
    public function resolve(string $question,?string $previous=null):string {
        $q=trim($question);
        if(!$previous)return $q;
        if(preg_match('/^(?:and|what about|how about)\s+(.+?)[?!.]*$/i',$q,$m)){
            if($this->technologies($m[1]))return 'Which projects use '.$m[1].'?';
            return 'Tell me about '.$m[1];
        }
        if(preg_match('/^(?:tell me more|more details|what (?:technologies|features) (?:does it|do they)|what (?:is|are) (?:its|their)|how does it|how do they|does it|do they|is it|are they|what about its)\b/i',$q))return mb_substr($previous,0,500).' — '.$q;
        return $q;
    }
    public function greeting(string $q):?string {
        // Begin portfolio natural replies v2.
        // Match complete phrases so greetings do not swallow portfolio questions.
        $phrase = strtolower(str_replace(['’', '‘'], "'", trim($q)));
        $phrase = preg_replace('/\s+/u', ' ', $phrase) ?? $phrase;
        $phrase = trim($phrase, " \t\r\n!?,.");

        $greeting = '(?:hi|hello|hey)(?: there)?|(?:good )?(?:morning|afternoon|evening)|salaam|salam|assalaa?m(?:u)?[ -]+alaikum|as[ -]salaa?m(?:u)?[ -]+alaikum|السلام عليكم';
        $withoutGreeting = preg_replace('/\A(?:'.$greeting.')[ ,.!?]+/u', '', $phrase) ?? $phrase;

        $urduCheckIn = '/\A(?:(?:a{1,4}p) )?kais(?:e|ay|ai|ey|i) (?:h(?:ai|ei|e)n|hai|ho)(?: a{1,4}p)?\z/u';
        if (preg_match($urduCheckIn, $withoutGreeting) || preg_match('/\A(?:kya|kia) haal (?:hai|hain)\z/u', $withoutGreeting)) {
            $prefix = preg_match('/\A(?:salaam|salam|assalaa?m|as[ -]salaa?m|السلام)/u', $phrase)
                ? 'Wa alaikum assalam! '
                : '';
            return $prefix.'Main theek hoon, shukriya! Aap kaise hain?';
        }

        $naturalReplies = [
            'shukriya|bohat shukriya|bohut shukriya' => 'Koi baat nahi! Burhan ke projects ke baare mein bhi pooch sakte hain.',
            'allah (?:hafiz|hafeez)' => 'Allah Hafiz! Apna khayal rakhein.',
            "(?:how (?:are you(?: doing)?(?: today)?|is it going|is your day(?: going)?)|how(?:'s|s) (?:it going|your day(?: going)?)|what(?:'s|s) up)"
                => 'I’m here to help! Want to explore Burhan’s projects or tech stack?',
            'good morning|morning'
                => 'Good morning! What would you like to explore in Burhan’s portfolio?',
            'good afternoon|afternoon'
                => 'Good afternoon! Want to see what Burhan has built?',
            'good evening|evening'
                => 'Good evening! I can help you explore Burhan’s projects, skills, or education.',
            'salaam|salam|assalaa?m(?:u)?[ -]+alaikum|as[ -]salaa?m(?:u)?[ -]+alaikum|السلام عليكم'
                => 'Wa alaikum assalam! What would you like to know about Burhan’s work?',
            '(?:hi|hello|hey) there|nice to meet you|pleased to meet you'
                => 'Hello! I’m Burhan’s portfolio assistant. Want to take a look at his projects?',
            "(?:what can you (?:do|help me with)|who are you|are you burhan|are you (?:a bot|an ai)|can you help(?: me)?|could you help(?: me)?|how can you help(?: me)?)"
                => 'I’m Burhan’s portfolio assistant. I can help you find his published projects, tech stack, education, and services. Try asking, “What has Burhan built with Laravel?”',
            'thanks(?: a lot| so much| for (?:the|your) help)?|thank you(?: so much| very much| for (?:the|your) help)?|thankyou'
                => 'You’re welcome! Feel free to ask about another project or skill.',
            'bye(?: bye)?|good ?bye|see you(?: later| soon)?|take care|good night'
                => 'Take care! You can come back any time to explore more of Burhan’s work.',
        ];

        foreach ($naturalReplies as $pattern => $reply) {
            if (preg_match('/\A(?:'.$pattern.')\z/u', $phrase) || ($withoutGreeting !== $phrase && preg_match('/\A(?:'.$pattern.')\z/u', $withoutGreeting))) {
                return $reply;
            }
        }
        // End portfolio natural replies v2.
        if(preg_match('/^(?:hi|hello|hey|assalam(?:u)? alaikum|salam|good morning|good afternoon|good evening)[\s!.?]*$/i',trim($q)))return 'Hello! I am Burhan’s software developer portfolio assistant. Ask me about his published projects, technology stacks, education or services.';
        if(preg_match('/^(?:thanks|thank you|thankyou)[\s!.?]*$/i',trim($q)))return 'You’re welcome! Feel free to ask about another project or skill.';
        return null;
    }
    public function search(string $question,array $entries,?string $previous=null):array {
        $q=$this->resolve($question,$previous);
        if($this->greeting($q))return [];
        // Preserve named-project context before splitting compound questions.
        if ($previous && $q !== trim($question) && str_starts_with($q, mb_substr($previous,0,500).' — ')) {
            $prior = $this->search($previous, $entries);
            if (count($prior) === 1 && $prior[0]['type'] === 'project') return $prior;
        }
        // Independently answer explicitly separate questions pasted into one field.
        $parts=preg_split('/(?<=\?)\s*(?=[\pL])|\n+|\s+(?:and|also)\s+(?=(?:tell me|which|what|show|list|how|where|who)\b)/iu',$q,-1,PREG_SPLIT_NO_EMPTY);
        if(count($parts)>1){
            $merged=[];$prior=null;
            foreach(array_slice($parts,0,6) as $part){
                $part=$this->resolve($part,$prior);
                foreach($this->search($part,$entries) as $entry)$merged[$entry['type'].'|'.$entry['url'].'|'.$entry['title']]=$entry;
                $prior=$part;
            }
            return array_values($merged);
        }
        $projects=array_values(array_filter($entries,fn($e)=>$e['type']==='project'));
        $tech=$this->technologies($q);
        // A named project is a stronger signal than incidental words in the question.
        $named=array_values(array_filter($projects,fn($e)=>$this->has($q,trim(preg_split('/\s+[—–-]\s+/', $e['title'])[0]))||$this->has($q,$e['title'])||($this->has($q,'car rental')&&$this->has($e['title'],'car rental'))));
        if($named)return array_slice($named,0,8);
        $projectIntent=(bool)preg_match('/\b(projects?|applications?|websites?|recommend|systems?)\b/i',$q);
        if($projectIntent && $tech){
            return array_values(array_filter($projects,function($e)use($tech){
                $stack=$e['technologies']??$e['text'];
                foreach($tech as $t){
                    // Match aliases for Node and Express as well as canonical names.
                    $aliases=array_keys(array_filter(self::TECH,fn($v)=>$v===$t));
                    if($t==='AI' && ($this->has($stack,'Gemini')||$this->has($e['title'],'AI')))continue;
                    if(!array_filter(array_merge([$t],$aliases),fn($a)=>$this->has($stack,$a)))return false;
                }
                return true;
            }));
        }
        if(!$projectIntent && preg_match('/\b(education|university|degree|qualification|academic background|school|college|semester|cgpa|gpa|matric|fsc)\b/i',$q))return array_values(array_filter($entries,fn($e)=>$e['type']==='education'));
        if(!$projectIntent && preg_match('/\b(certificates?|certifications?|credentials?)\b/i',$q))return array_values(array_filter($entries,fn($e)=>$e['type']==='certification'));
        if(!$projectIntent && preg_match('/\b(blogs?|articles?)\b/i',$q))return array_values(array_filter($entries,fn($e)=>$e['type']==='blog'));
        if(!$projectIntent && preg_match('/\b(experience|employment|work history)\b/i',$q))return array_values(array_filter($entries,fn($e)=>$e['type']==='experience'));
        if(!$projectIntent && preg_match('/\b(services?|hire|freelance)\b/i',$q))return array_values(array_filter($entries,fn($e)=>$e['type']==='services'));
        if(!$projectIntent && preg_match('/\b(skills?|competencies|technical background)\b/i',$q) && !$tech)return array_slice(array_values(array_filter($entries,fn($e)=>in_array($e['type'],['competencies','skill'],true))),0,12);
        if(!$projectIntent && preg_match('/\b(who is burhan|about burhan|about yourself|introduce yourself|introduce burhan)\b/i',$q))return array_values(array_filter($entries,fn($e)=>$e['type']==='about'));
        $tokens=preg_split('/[^\pL\pN+#.]+/u',strtolower($q),-1,PREG_SPLIT_NO_EMPTY);
        $tokens=array_values(array_unique(array_filter(array_diff(array_map(fn($v)=>trim($v,'.'),$tokens),explode(' ','what which who where when how does can the and for you your about with burhan tell me is are a of in to i my do have his he please projects project use uses using demonstrate applications application websites website recommend more details it its they their them show list developed built has that all some give many any best advanced software systems system')),fn($t)=>strlen($t)>=2)));
        if($projectIntent && !$tokens)return $projects;
        $scores=[];
        foreach($entries as $i=>$e){
            if($projectIntent && $e['type']!=='project')continue;
            $score=0;
            foreach($tokens as $t)$score+=($this->has($e['title'],$t)?12:0)+($this->has($e['technologies']??'',$t)?7:0)+($this->has($e['text'],$t)?2:0);
            if($score>0)$scores[$i]=$score;
        }
        arsort($scores);
        return array_map(fn($i)=>$entries[$i],array_slice(array_keys($scores),0,12));
    }
    public function local(array $matches):string {
        if(!$matches)return 'I could not find matching published portfolio information. Try a project name, technology, service or education.';
        return implode("\n\n",array_map(fn($e)=>'**'.$e['title'].'**'."\n".$e['text'],$matches));
    }
}
