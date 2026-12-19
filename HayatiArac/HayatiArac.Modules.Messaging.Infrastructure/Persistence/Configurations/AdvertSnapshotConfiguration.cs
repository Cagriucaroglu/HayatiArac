using HayatiArac.Modules.Messaging.Domain.Entities;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace HayatiArac.Modules.Messaging.Infrastructure.Persistence.Configurations;

public class AdvertSnapshotConfiguration : IEntityTypeConfiguration<AdvertSnapshot>
{
    public void Configure(EntityTypeBuilder<AdvertSnapshot> builder)
    {
        builder.ToTable("AdvertSnapshots");

        builder.HasKey(x => x.Id);

        builder.Property(x => x.AdvertId).IsRequired();
        builder.HasIndex(x => x.AdvertId).IsUnique();

        builder.Property(x => x.Title)
            .IsRequired()
            .HasMaxLength(200);

        builder.Property(x => x.SellerId).IsRequired();

        builder.Property(x => x.SellerDisplayName)
            .IsRequired()
            .HasMaxLength(200);

        builder.Property(x => x.CreatedAt).IsRequired();
        builder.Property(x => x.UpdatedAt);
    }
}
