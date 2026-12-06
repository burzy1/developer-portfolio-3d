<?php
namespace App\Services;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\Http;
class PortfolioGithub {
    public function snapshot(bool $refresh=false): array {
        $user=(string)config('portfolio_integrations.github_username');
        if(!preg_match('/^[a-zA-Z0-9-]{1,39}$/D',$user))return ['status'=>'unavailable'];
        $key='portfolio.phase6.github.'.strtolower($user);
        $saved=Cache::get($key);
        if(!$refresh && $saved && Cache::has($key.'.fresh'))return $saved+['status'=>'cached'];
        if(Cache::has($key.'.attempt'))return $saved?array_merge($saved,['status'=>'stale']):['status'=>'unavailable'];
        if(!Cache::add($key.'.attempt',true,60))return $saved?array_merge($saved,['status'=>'stale']):['status'=>'unavailable'];
        try {
            $client=Http::acceptJson()->withHeaders(['User-Agent'=>'DeveloperPortfolio','Accept'=>'application/vnd.github+json'])->connectTimeout(4)->timeout(8)->withoutRedirecting();
            $profile=$client->get('https://api.github.com/users/'.$user)->throw()->json();
            $repos=[]; $complete=false;
            for($page=1;$page<=3;$page++){
                $r=$client->get('https://api.github.com/users/'.$user.'/repos',['per_page'=>100,'page'=>$page,'sort'=>'updated','type'=>'owner'])->throw()->json();
                foreach($r as $repo)if(empty($repo['private']))$repos[]=$repo;
                if(count($r)<100){$complete=true;break;}
            }
            $languages=[];foreach($repos as $r){if(!empty($r['language']))$languages[$r['language']]=($languages[$r['language']]??0)+1;}arsort($languages);
            $data=['username'=>$user,'profile_url'=>'https://github.com/'.$user,'public_repositories'=>(int)$profile['public_repos'],'sampled_repositories'=>count($repos),'complete'=>$complete,'stars'=>array_sum(array_column($repos,'stargazers_count')),'forks'=>array_sum(array_column($repos,'forks_count')),'languages'=>$languages,'recent'=>array_map(fn($r)=>['name'=>$r['name'],'url'=>'https://github.com/'.$user.'/'.rawurlencode($r['name']),'language'=>$r['language'],'updated_at'=>$r['updated_at']],array_slice($repos,0,6)),'synced_at'=>now()->toIso8601String()];
            Cache::put($key,$data,now()->addDays(7)); Cache::put($key.'.fresh',true,3600);
            return $data+['status'=>'live'];
        }catch(\Throwable){return $saved?array_merge($saved,['status'=>'stale']):['status'=>'unavailable'];}
    }
}
