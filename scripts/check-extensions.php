<?php
$required=['pdo_sqlite','pdo_mysql','dom','mbstring','xml','fileinfo'];
$missing=array_values(array_filter($required,fn($extension)=>!extension_loaded($extension)));
if($missing){fwrite(STDERR,'Missing PHP extensions: '.implode(', ',$missing).PHP_EOL);exit(1);}
echo 'Required PHP extensions available.'.PHP_EOL;
