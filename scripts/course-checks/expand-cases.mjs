// Command lines checked against real bash for the ExpansionVisualizer (post 02). Shared by the generator and the test.
export const CASES = [
  'ls', 'ls -la', 'cat welcome.txt', 'ls *.txt', 'ls *.log', 'echo *', 'echo .*', 'echo *.pdf', 'echo report-?.txt',
  'echo report-*.txt', 'echo report-[12].txt', 'echo [!a-m]*', 'echo [a-e]*.log', 'echo evidence/*', 'echo evidence/.*',
  'echo */', 'echo e*/*.csv', 'cat my file.txt', 'cat "my file.txt"', "cat 'my file.txt'", 'cat my\\ file.txt',
  'echo $USER', 'echo "$USER"', "echo '$USER'", 'echo $HOME', 'echo ~', 'echo ~/notes.txt', 'echo "~"', 'cat $NAME',
  'cat "$NAME"', 'echo $P', 'echo "$P"', 'echo $NOPE', 'echo "$NOPE"', 'echo a$EMPTY b', 'echo "$EMPTY"', "echo ''",
  'echo ${USER}s', 'echo $USERs', 'echo hi-$USER-!', 'cat -', 'cat ./-', 'cat -- -', 'echo "*.log"', 'echo \\*.log',
  'echo {a,b,c}.txt', 'echo report-{1..3}.txt', 'echo {x,y}{1,2}', 'echo "{a,b}"', 'echo {a}', 'mkdir -p logs/{2024,2025}',
  'echo "a   b"   c', 'echo a"b"c', "echo 'it'\\''s'", 'echo "say \\"hi\\""', 'echo \\$USER', 'echo [ab', 'echo a*b*c',
  'echo $HOME/*.log', 'echo /home/agent/report-1*', 'echo *.{txt,log}', 'echo x$P', 'echo $P$P',
]
