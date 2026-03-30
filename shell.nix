# to use this, simply run `nix-shell`
{
  pkgs ?
    import <nixpkgs> {
      config = {
        allowUnsupportedSystem = true;
        allowUnfree = true;
      };
    },
}:
pkgs.mkShell {
  buildInputs = with pkgs;
    [
      nodejs_22
      typescript
      vscode
    ]
    ++ [
      typescript-language-server
      vscode-langservers-extracted
    ];

  installPhase = ''
    npm install
  '';

  shellHook = ''
    echo "⟡ ˚｡ ･ ─── ˗ˏˋ GEnv environment ˎˊ˗ ─── ･ ｡ﾟ⟡ "
    echo "Environment Ready!"
    echo "Node: $(node --version)"
    echo "npm: $(npm --version)"
    echo "-------------------------------------------------------"
  '';
}
